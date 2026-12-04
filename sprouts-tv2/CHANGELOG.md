# Sprouts TV 2 changelog

## The ending matches Grok Fable Astra (Dec 4 2026)

Will: "Do it." (after Grok Fable Astra was found on branch `claude/sweet-bohr-htcdk5`). That game opens with three AIs'
answers "stapled" together, and "the staple also went through the wall of the game next door... It had a lantern."
Marcus with his van, Erin, Louie, lil Bottie and Derek's van doors are all in it, and its data center under the peak
"hums at 67 hertz". The ending now hands over to that. All new lines are mine.

- **The blast is the hole in the wall.** New shot: "The blast does not stop at the mountain. It goes straight through
  a wall nobody knew was there."
- **Everyone from the meadow goes**, Marcus, Derek and the van included. Morning: "Morning. The Lantern still burns,
  and the valley is still here. The van is not." Scout (not Marcus, who is gone): "Will? Erin? Louie? ...Marcus?
  Derek? I'm writing this down. Somebody has to." Last shot: "Through the wall, three AIs are arguing about a game.
  Everyone from the meadow wakes up in it."
- **67 hertz.** Scout at the hum: "I measured it. Sixty-seven hertz. Same note as Marcus's van when it idles."
- THE END: "WILL, ERIN, LOUIE, MARCUS AND DEREK WOKE UP SOMEWHERE ELSE. TO BE CONTINUED IN GROK FABLE ASTRA."
  Scout's last notebook page names all five and the van.
- 9 shots in the nuke scene now (179 in all). Tested: every suite passes (tv 34, tv2 65, pocket 16, scenes 48, music
  20, projects 34, coast 188, valley 50, story 17, saves 25); the bot reached THE END from a new game.

## The other game's name (Dec 4 2026)

The end screen said GROK ASTRA FABLE. Found in this repo (branch `claude/sweet-bohr-htcdk5`, folder `grok-fable-astra`),
the game is called **Grok Fable Astra**, so the end screen now says that. Nothing else changed; scenes suite 48 pass.

## Cleanup and optimization (Dec 4 2026)

Will: "Keep developing the game, polish, remove old bad code, optimize."

### What was looked for, and how

- **Unused code**, two ways. A scan for names defined and never used, and a coverage run: one browser page played the
  whole game from a new game to THE END with the button-only bot, then every menu, every scene, photo mode, player
  two, Louie's morning, rain, raids, an expedition and the van at night, recording which functions ever ran.
  **1,390 of 1,445 functions ran.** The 55 that did not were real features the tour did not reach (the valley
  projects, trail-post travel, a controller or the phone's touch pad, full screen), plus the old 2D story backdrops.
- **Speed**, by measuring. In normal play the game's own code takes under 1 ms a frame (about 3 ms at worst with
  fifty sprouts at night); the 3D scenes about 5 to 6 ms; start-up about 0.1 s; memory about 4 MB. Those numbers are
  from a computer with no graphics card, so a real one has more room. Nothing needed a rewrite to be fast.

### Removed

- The old 2D story backdrops (the relight, the cave, the party, the sprouts, the six kinds, home, the trail) and the
  shard drawing only they used. The story has been told in 3D since Nov 17; only the valley projects still use 2D
  scenes, and they keep their three backdrops.
- Leftovers from the Pocket Lantern console: the Rootdeep capsule machine and its tickets, an unused text helper and
  its comment, an unused music-state table, an empty music slot in both page shells and the build, an unused 3D helper,
  an unused variable, and comments still talking about cartridges and the shelf.

### Fixed

- **A wild Dew beside the Waterworks sign was plucked every time A was pressed at the sign**, so the sign could not be
  opened from that side. Now, standing still and facing a project's sign or a trail post, A uses the sign unless the
  sprout is right in front of Will. Found by the new projects test.
- **The valley projects' scenes now show the valley across the whole television.** They drew the middle 240 and
  stretched the edge columns sideways, which smeared trees and water into stripes at both sides.
- A save could throw if a person's ask number ran past the end (only reachable by hand-editing, but it now saves).
- 3D scenes clear only the strips the picture does not cover.

### Tested

- **New: `tests/projects.js`**, the six valley projects built with button presses: every one of the 22 stages opens,
  takes its crew and plays its scene; each finished project gives its hat and pays out the next morning; a finished
  site takes ten more sprouts twice a day. Passed four runs in a row.
- 497 checks pass: tv 34, tv2 65, pocket 16, scenes 48, music 20, projects 34, coast 188, valley 50, story 17,
  saves 25. (tv's project-page check was rewritten for the full-width scenes.)
- The bot from a new game to THE END on the cleaned-up build: day 9 to 10, all asks, nothing set aside, nothing thrown.
  The stress test: nothing broke.

### Not done

- Still not played by a person on the television, or listened to.
- The bot still does not build the projects on its own; the new test does that part.

## Polish pass: version 1.0 (Dec 1 2026)

Will: "Can we run a polish pass on the whole game and get it ready to be done."

Everything a player can see was put on screen and looked at: all 29 menus and screens on the TV build and on the
phone build (in a phone-shaped portrait window), all ten areas of the valley at day, dusk, night and in rain, one
frame of every one of the 178 shots in the 37 scenes, and the TV build at seven window sizes from 800 x 600 to 4K.
Every player-facing line (974 of them) was run through a spellchecker and measured against the space it is drawn in.
**Still not played by a person, on a television or a phone, or listened to.**

### Fixed

| Found | Fix |
|---|---|
| **The MAP screen was blank.** So were the trail-post hop and the HOME desk menu. All three were lost in the Nov 19 rewrite of Settings, which replaced their drawing code along with the old settings. The game still worked underneath (the bot moved sprouts in blind), so no test noticed. | Put back from the copy before it. The map also shows the door in the North Meadow once it is open. A new check makes sure every screen the game can be on has drawing code, and that these three draw something. |
| Long pop-ups ran off the screen (the North Light resting, Louie as player two, packed lunch, wild sprouts growing back). | A pop-up too long for the big letters uses the small ones. |
| One evening report line ran past the edge on the phone. | Shortened ("SOIL KEPT SAFE FROM THE GRUBS"). |
| An area's name sat on top of the garden's order strip and the arrow's box when walking into the garden. | The name is drawn lower. |
| The Controls page's last line sat on the line above it on the phone. | Moved down a line. |
| ERASE EVERYTHING still said "a brand-new cartridge". | "A brand-new game." |
| Three British spellings in story lines (gray Pebs, neighbor, color). | American, like the rest. |

### Added

- **A version number**: V1.0 in the corner of Settings, and at the very end of the credits.

### Checked and fine

- Spelling: nothing wrong apart from the three above. Marcus's AYYY, BROOO and LET'S GOOO are on purpose.
- Every hint fits in its strip, every floating label and evening report line fits the screen.
- Window sizes: the picture is always a whole-number scale and centred, with no stretching, at 800 x 600, 1024 x 768,
  1280 x 720, 1366 x 768, 1920 x 1080, 2560 x 1080 and 3840 x 2160.
- Every scene's 178 shots, frame by frame, after the finale's tree clearing: nothing broken.
- No leftover console words, placeholders or developer text in anything a player sees.

### Tested

- 463 checks pass: tv 34, tv2 65 (2 new: every screen has drawing code; the map, hop and desk draw), pocket 16,
  scenes 48, music 20, coast 188, valley 50, story 17, saves 25.
- The bot from a new game to THE END with buttons only: TV build day 9, phone build day 9 (wedding book full too).
  Nothing set aside, nothing thrown. The soak: nothing broke.

### Not done, on purpose

- Balance is unchanged. In the bot's runs Louie reaches his top level around day 8 and keeper rank 12 to 14 by the
  end. Whether that is too fast is Will's call after playing.
- The title now reads "A NORTH COAST STUDIOS GAME" under SPROUTS (Will, Dec 1: "Make her North Coast Studios"). It
  used to say "A POCKET LANTERN GAME", the console it came from. The studio name that sat in the bottom corner, which
  would now say the same thing twice, became the version number.

## The finale: the data center gets nuked (Dec 1 2026)

Will: "At the end can the data center get nuked, which will explain why they ended up in Grok Astra Fable (another
game we made), and then after you make the end of the game have a bot play through and bug test and we will make this
a finished product."

**The idea is Will's; every line and how it is staged is mine. I could not read Grok Astra Fable**: it is not in this
repository, and this session was refused access to the other repositories. So the hand-off is kept loose: Will, Erin
and Louie "wake up somewhere else". Nothing here has been played by a person, watched at full speed, or heard.

![The finale](playtest/finale.png)

### What happens

1. **The hum.** The day after the North Light rests, the arrow says SOMETHING HUMS IN THE NORTH MEADOW. Walking in
   (or dusk, for anyone who never goes) plays a scene: everyone hears it, and a door opens in the rock at the top of the
   meadow. It is drawn in the valley from then on.
2. **The door.** THE DOOR IN THE ROCK: 12 SPROUTS, counted on the arrow. With twelve following, Will goes down.
3. **The data center** (12 shots, indoors: racks, blinking lights, a screen that reads TRAINING DATA: SUNKEEP).
   lil Bottie drops in, says the valley is very good training data, the sprouts pull the plugs, and he hits his rate
   limit.
4. **The nuke** (8 shots). Everyone runs. The building at the foot of the mountain is on fire with him waving on the
   roof (his Knockout super, staged the same way). NUKE THE DATA CENTER. Will walks away from the blast. White. Morning:
   the valley is still there; Will, Erin and Louie are not. Marcus: "...Will? Bro?"
5. **Credits**, now ending "AND LIL BOTTIE, AS HIMSELF", then **THE END**: "WILL, ERIN AND LOUIE WOKE UP SOMEWHERE
   ELSE. TO BE CONTINUED IN GROK ASTRA FABLE." A goes back to the valley; the door stays shut and smoking.

The relight still ends on the TWO LIGHTS card. The credits moved from there to THE END.

Also: a seventh cutscene theme, for lil Bottie (fast, minor, robotic: `playtest/music/cutscene-bottie.mp3`); a last
notebook page (DATA CENTER); a line from each of Erin, Ranger, Scout and Marcus while the door is open; the three
scenes in the Collection after AT REST. 37 scenes, 178 shots.

### The bot played it to THE END

`tests/honest.js`, a new game, the controller's buttons only, on the final build:

| What happened | When |
|---|---|
| First sprouts plucked (Erin, first ask) | D1  3% |
| Louie petted three times | D1 17% |
| Ranger met (scene) | D1 19% |
| Scout met (scene) | D1 25% |
| Marcus met at the van (scene) | D1 27% |
| North bramble burned | D1 22% |
| Garden: five flowers, five gardeners | D1 81% |
| The key dug up (scene) | D1 81% |
| Key carried home | D1 90% |
| Five sprouts moved into the house | D1 99% |
| First shard home (scene) | D2 32% |
| West crystal smashed | D2 66% |
| Pond road unlocked (scene) | D2 67% |
| Island shard swum home by Dews | D3 15% |
| Thornback woken (scene) | D3 42% |
| Fourth shard: the Lantern is whole (scene) | D3 43% |
| The Lantern calls, at night (scene) | D4 78% |
| Through the sun door (scene) | D4 80% |
| Ten sprouts fix the lamp room (scene) | D5  7% |
| The lens carried home (scene) | D5 28% |
| The relight and the ending (scenes) | D5 78% |
| Last of the thirty asks handed in | D5 56% |
| The North Light rests (scene) | D8 78% |
| Wedding book full: save the date (scene) | D8 12% |
| The hum: the door in the North Meadow opens (scene) | D9  4% |
| Twelve sprouts down: the data center, the nuke (scenes), credits, THE END | D9 10% |

All thirty asks, the wedding book and THE END, nothing set aside, nothing thrown. Before this one, a run on the TV
build reached THE END on day 10 and one on the phone build on day 9. The log is `playtest/honest-run.txt`.

### Found while testing (fixed)

- The meadow's 3D close-ups put the camera after the things that glow, so a shot could depend on the one before
  it (the coast suite's "same picture twice" check caught it). The camera goes first now.
- Trees stood between the camera and the door; the ground in front of the door is kept clear now.
- The CONTROLS page's "B: BACK" sat half off the bottom of the screen. Moved up; the credits' "A: SKIP" too.
- The story suite could press START a frame before the blaze began and land in the pause menu instead. The test
  now waits a frame (the game was right).

### Tested

- 457 checks pass: tv 34, tv2 63, pocket 16, scenes 48 (12 new for the finale), music 20, coast 188, valley 50,
  story 17, saves 27 (thirteen saves now, including the hum and after THE END). The story suite passed three runs in a
  row after the fix.
- The soak: Erin's day, two chaos seeds for two days, one late-game seed. Nothing broke.
- Three runs to THE END by the bot (two on the TV build, one on the phone build).
- Every finale shot was rendered at three points and looked at.

### Not tested, not done

- Not played by a person, on a television or a phone. Not heard: the hum, the alarm, the blast and Bottie's theme are
  unheard.
- Grok Astra Fable's opening. When I know it, the last shot and THE END card can match it.
- Choices that are mine: Marcus and Derek stay behind; the wedding stays unheld; the valley is playable after THE END.

## One song, and music for the cutscenes (Nov 19 2026, fourth round)

Will: "we could just loop like the August one, the music from the original game, instead of having both songs. And
for the cutscenes, you can develop music, unless you already did that."

**I have not heard any of this.** Everything below was checked by measuring, not by listening.

### One song

- I read "the August one" as **Autumn Study**. The build now carries only that song and loops it. If you meant the
  other one (Beautiful Sprouts, the first Sprouts song), it is one word in `build.py` (`SONG`).
- It no longer starts over between the menus and the valley: there is one list now, so it carries on.
- Each build is 2.6 MB (it was 4.8 with both songs).

### Cutscene music (new, mine)

The scenes had sound effects but no music of their own: the song just played on underneath. There are now six short
themes, written as notes and played by the same little oscillators the sound effects use, so they add nothing to the
file. While a scene plays, the song drops to silence but keeps running, so it has not restarted when the scene ends.
The music volume setting covers both; music off means no theme.

| Theme | Feel aimed for | Scenes |
|---|---|---|
| lantern | warm, 80 bpm, C major | the welcome, Ranger, Scout, each shard home, the key, the lens, the wedding book, the moonblooms |
| van | lazy reggae one-drop with a swung off-beat, 88 bpm | every Marcus and Derek scene: the van, the road, the job, the session, the rain, the berries, who is it, the hot tub, the leak |
| mystery | slow bells over a drone, 60 bpm, A minor | the dawn, the call, the coast, the arch, at rest, Bessie |
| triumph | a march, 104 bpm, D major | the blaze, the relight, the ending |
| thorn | low and lumbering, 66 bpm, E minor | Thornback wakes, not tonight, the slide |
| louie | quick and bouncy, 138 bpm, F major | the dream, the zoomies, the button |

Listen to them without playing: `playtest/music/cutscene-*.mp3` (eight bars each, rendered from the game's own code).

### Tested

- `tests/music.js` (new, 18 checks): every one of the 34 scenes names a theme; every bar is sixteen steps of notes in
  the theme's scale; the strong beats land on the chord (94 of 100 across the six); each theme renders to sound with
  no silent bar and nothing clipped; a scene starts its theme, the next scene changes it, play stops it; one song is
  in the build and the player is set to loop it.
- By spectrum, 174 of 176 lead notes in the rendered files sit at the pitch they were written at (the two that do not
  are a low C sharing its pitch with the bass under it).
- 448 checks pass in all: tv 34, tv2 63, pocket 16, scenes 36, music 18, coast 189, valley 50, story 17, saves 25.

### Not tested

- **Not listened to.** Whether the themes are any good, whether the parts are balanced, whether the van theme has the
  feel you wanted, and whether the hand-over between song and theme is smooth: all of that needs ears.
- Whether the song's loop point is clean was not checked. The file is played end to start as it is.
- Two test checks were loosened because they were wrong, not the game: petals can grow a little while the game is
  shut (the saves test demanded an exact match), and Louie may eat a snack on the way in his morning (the test
  assumed he had not).

## Locking in: the whole game played with the buttons (Nov 19 2026, third round)

Will: "Now your goal is making sure the game's playable up to wherever it's at, the story at the current point. And
if we need to add anything, add it. I want to try to start finalizing this game, so let's really lock in."

Until now the story run helped itself: it carried things, opened gates and counted asks as done when its autopilot
stalled. So "it plays to the end" had never really been shown. This round a new bot plays with the controller's
buttons and nothing else, and everything it could not do was either fixed in the game or learned by the bot.

**It is still a bot. Nobody has played this by hand, on a television or a phone, or listened to it.** The bot reads
exactly where everything is, never gets lost and never gets bored. It shows each step is possible. It does not show
the game is clear or fun, and its times are a floor.

### The honest run

`tests/honest.js`, from a new game, on the final build. No item carried for it, no gate opened, no sprout made, no
ask counted. Day and how far through that day:

| What happened | When |
|---|---|
| First sprouts plucked (Erin, first ask) | D1  2% |
| Louie petted three times | D1 12% |
| Ranger met (scene) | D1 14% |
| Scout met (scene) | D1 21% |
| Marcus met at the van (scene) | D1 23% |
| North bramble burned | D1 18% |
| Garden: five flowers, five gardeners | D1 77% |
| The key dug up (scene) | D1 77% |
| Key carried home | D1 86% |
| Five sprouts moved into the house | D1 95% |
| First shard home (scene) | D2 34% |
| West crystal smashed | D2 68% |
| Pond road unlocked (scene) | D2 70% |
| Island shard swum home by Dews | D3 14% |
| Thornback woken (scene) | D3 41% |
| Fourth shard: the Lantern is whole (scene) | D3 43% |
| The Lantern calls, at night (scene) | D4 78% |
| Through the sun door (scene) | D4 82% |
| Ten sprouts fix the lamp room (scene) | D5 20% |
| The lens carried home (scene) | D5 42% |
| The relight and the ending (scenes) | D5 78% |
| Last of the thirty asks handed in | D7  2% |
| The North Light rests (scene) | D8 78% |
| Wedding book full: save the date (scene) | D11  7% |

All thirty asks were handed in, it never set an ask aside, and nothing threw. Three full runs were made; each
finished the story. The log is `playtest/honest-run.txt`. A three day run on the phone build made the Lantern whole
on day 3.

### What the run found in the game (fixed)

| Found | Fix |
|---|---|
| **Louie's heart in the first minutes.** Erin asks Will to pet Louie while Will is standing in front of her. Louie comes round with his heart up, and A started Erin talking again instead. The bot stood there for three minutes. | While that ask is live, the heart wins over a person, a post, a sign or the van. Once it is done, A talks as before. |
| **A throw beside a trail post, a sign, the van or the arch.** With the aim on a berry behind a trail post, A opened the travel list on every press. The bot spent two game days throwing at one berry in the orchard and most of a day at one on the beach. | The rule people already had now covers these: if the aim is on something, the throw wins unless Will is right up against the post. |
| **Ranger's trail posts, again.** The beach post is behind Marcus's padlocked job site until the key is found, and the arrow led there anyway. | The arrow only leads to posts that can be walked to. When every post left is shut away it lets go of Ranger, and he says which one and why (a new line, mine). |
| **The empty-crew safety net never fired.** Each morning the Lantern should start Will off again if he has nobody. It counted wild sprouts across the valley as "some left". | It looks at what Will can use: nobody out, nothing in the Lantern's soil, no seeds on the way. Then three Embers. |

Three things the bot had to learn that the game had right all along: the island shard wants Dews thrown into the
water (Marcus says so), the beam's marker is the doorway and you walk on through it, and Erin's orders need the seed
sign switched (she says so).

### Added

- **CONTROLS** in Settings: every button for keyboard and controller, and on the phone build the buttons on the
  glass. ![Controls](playtest/controls.png)
- **CREDITS**: they roll after the last scene, before the TWO LIGHTS card, and again from Settings. The cast, and the
  songs in the build with the artist each file names. No person is named otherwise. ![Credits](playtest/credits.png)
- Settings lost its BACK row to make room (B goes back, as the strip under the list says).
- **Each build is 4.8 MB, down from 13.8.** The build was carrying two songs that belong to other cartridges.

### No dead ends

Checked, with a test for each: a shard being carried when night falls is lying there in the morning; night falling
on the coast puts Will back at the Lantern with his crew; the island shard dropped in the pond can be picked up
again by Dews from the nearer bank; an empty crew is restarted (above).

### Saves

The honest run writes the game's own save each time the story moves on. Twelve of them are kept in `tests/saves/`,
from the first hour to the wedding date. `tests/saves.js` puts each in storage, opens the page, presses CONTINUE and
plays two minutes: the day, shards, petals and people are as saved, and nothing throws.

### Tested

- 430 checks pass: tv 34, tv2 63, pocket 16, scenes 36, coast 189, valley 50, story 17, saves 25.
- New in tv2: the Controls page, the credits, the songs in the file, the safety net, Louie's heart both ways, the
  throw past a post both ways, the trail-post arrow, and the three no-dead-end checks.
- Three full honest runs (television build) and one three day run (phone build).

### Not tested, not done

- Not played by a person. Not on a television, a phone or a real controller. Not listened to.
- The hidden scenes did not come up in the honest run (it never goes to the van at night). They are checked by
  their triggers in `tests/scenes.js`, as before.
- The bot's pace says nothing about balance. In its runs Louie reached his top level by about day 8 and keeper rank
  14 by day 11, which may be faster than the "calmer" pass meant. That is for Will to judge.
- Expeditions were not sent in the honest run.
- `alt/` and `sprouts-tv/` were not touched.

## Cutscene clean-up and nine new scenes (Nov 19 2026, second round)

Will: "I love the van humor with Marcus and Derek and Will ... a little Cheech and Chong vibe. Check some of the
cutscenes and just clean them up. For example, the one where Derek rips through town, his truck's facing the wrong way
the whole time. Let's keep testing the new content as well. Add more cutscenes for the story."

Everything here was checked by script and by looking at rendered frames. **Nothing was played by hand, on a television
or phone, or listened to. No scene was watched running at full speed: each shot was looked at as stills.**

![Ten shots from the fixed and the new scenes](playtest/new-scenes.png)

### Cleaned up

Every one of the 25 earlier scenes was rendered three frames per shot (start, middle, end) and looked at.

| Scene | What was wrong | Now |
|---|---|---|
| The job ("Derek rips through town") | The van was turned a quarter turn from the way it travelled in all three driving shots, so it slid sideways. | It drives nose first. A check now measures this in every shot of every scene where the van moves. |
| The job | Nobody was driving: Marcus and Derek both sat in the side door. | The cab is open framed, Derek is at the wheel, Marcus rides in the door with the rig. |
| Thornback wakes, shot 6 | Erin faced away from Thornback while speaking to him. | She turns to him; Louie moved out of her way. |
| The coast, shot 3 | Louie stood inside Will. | Apart. |
| The leak, shots 1 and 2 | The camera started inside a dune; Derek talked to a wall. | Camera moved; Derek faces the pipe. |
| The relight, shot 4 | Marcus and Will had their backs to the camera for Marcus's line. | They turn. |
| Thornback's speaking shots | He faced a quarter turn off camera. | He faces it. |
| The key, shot 4 | The van was parked across the job site gate, on the far side from everyone. | On the near side. |
| The blaze (shots 3, 5), the ending (all seven), three shards | A second Erin, Will and Thornback: the night set draws its own cast and these shots also placed theirs. | One of each. |
| Scout | Wore Erin's hair. | A green cap of her own. |

### Nine new scenes (34 scenes, 152 shots now; 22 in the story, 12 hidden)

Every line in these is mine, not Will's. They are listed in `STORY-NOTES.md`.

| Scene | When it plays |
|---|---|
| **The paths** (Ranger, 3 shots) | The first time Will talks to Ranger, before his first ask. |
| **The notebook** (Scout, 3 shots) | The first time Will talks to Scout. |
| **The pond road** (4 shots) | When the Flow Pros key opens the job site. Derek drives the van through. |
| **The lens** (3 shots) | When the lens reaches the Lantern by day. After dark it goes straight to the relight, as before. |
| **Not tonight** (3 shots) | The first dusk Thornback turns a night grub away. After that it is a line over his head. |
| **At rest** (3 shots) | Dusk on the third night after the ending: the North Light banks down. Asleep for it, Will is told in the morning. |
| **The driest place** (hidden, 5 shots) | A at the van on a rain day. |
| **Eleven berries** (hidden, 6 shots) | A at the van after dark on a day ten berries came home. |
| **Who is it** (hidden, 6 shots) | A at the van after dark, on a night after the session. |

At the van after dark the order is: the session first, then eleven berries (if it was a ten berry day), then who is
it, then the usual lines.

### Found while testing

- **A scene queued in one game could play in the next.** Starting a new game, or loading, did not clear scenes waiting
  to play. It does now.
- **The tests were racing the real clock.** The game's own loop and timers kept running while a test stepped it by hand,
  so the same test could pass or fail from run to run (the coast suite failed three runs in four once the new scenes
  made it longer). A test can now hold the game still (`HOLD`, only reachable with `?dev`), and the stepped suites do.
  Two failures that were left after that were the test's own staging: Louie standing where a throw was aimed, and a
  buried treasure spot that is placed at random.
- **Ranger's last ask could hold the arrow on Ranger with nothing to do.** "Walk the four trail posts" pointed only at
  posts in places Will had already found, and fell back to Ranger himself. The fourth post is on the North Coast, behind
  the sun door, so before the call the arrow sat on Ranger and he repeated the ask (the story run's bot talked to him
  about a thousand times). Now the arrow leads to the nearest post still to be stood at, found or not. When only the
  coast's post is left and the door is shut, the arrow lets go of Ranger, and he says where the fourth one is (a new
  line, mine: see the story notes). It picks the ask up again when the door opens.

### Tested

- `tests/scenes.js` (new, 36 checks): the scene list and captions, the van's heading in every moving shot, each new
  scene from its real trigger and only once, the van's order after dark, each new scene played start to finish.
- All suites together: 393 checks pass (tv 34, tv2 52, pocket 16, scenes 36, coast 188, valley 50, story 17).
- After the clock fix the coast suite was run three times in a row and tv2 four times: the same result each time.
  The story suite passed three runs in a row and failed one before that (its autopilot plays with the game's own
  dice, so it can still lose a run).
- Soak: Erin's day, two chaos seeds for two days each, one late-game seed. Nothing broke.
- The story run played from a fresh save to day 10 and met every story scene, the new ones included:
  `playtest/story-run.txt`. The script still helps itself in places (it counted the trail posts as walked, for one);
  every such place is marked "helped" in the file.
- Fifteen of the fixed and new shots were also rendered on the phone build and looked at.

### Not tested, not done

- Not played by hand. Not seen on a television or a phone. Not heard: four of the nine new scenes have a sound cue
  and none of them was listened to.
- Timing was judged from stills. Whether a shot runs too long or a joke lands too late needs someone watching it.
- The three hidden van scenes were checked for order by calling the van directly, not by walking there at night.
- `alt/` and `sprouts-tv/` were not touched.

## First version (Nov 19 2026)

Will: make a copy of the standalone Sprouts, implement everything in the review document and finish the game, clean up
every cutscene, fill in the lore from the characters' personas, and the placeholders become real characters.

The document is the review "Sprouts: State of the Game" (Nov 18). This entry goes through it item by item.
Everything was checked by script. **Nothing was played by hand, on a television or phone, or listened to.**

![The ending](playtest/ending.png)

### The review, item by item

| Review item | What was done |
|---|---|
| The ending comes before half the game | **Done.** The blaze is a midpoint: the Lantern is whole and it still skips. The one ending and the win screen (TWO LIGHTS) come after the relight. |
| Erin's "You did it" moves to the relight; the blaze closes on Thornback | **Done.** Thornback half remembers at the blaze, fully at the call. |
| Marcus arrives on day 3 | **Done.** Flow Pros are locked out of their own job site, so Marcus and the van are by the west path from day one. His first ask is his lost key. In the story run he is met a third of the way through day one. |
| The second act is a single carry and a scene | **Done.** Beam, coast, pier, the flooded lamp room, fetch Marcus, ten sprouts to the light (a 3D scene), the lens, the relight, the ending. |
| Day 4 is thin; a reason to come back on day 5 | **Done.** The wedding book, expeditions, Scout's notebook, Ranger's posts, Marcus's bet, night grubs, rain days. |
| Ranger and Scout are placeholders doing chores | **Done.** Story asks, a line after every turn of the story, guide entries, and Scout's notebook. They keep their names. |
| Marcus and Derek get scenes but little story | **Done.** The leak they were rung about turns out to be the North Light. Derek has lines at the van. |
| Wedding planning | **Done.** The wedding book by the fire. Planned, not held: the date is left open. |
| A small threat with stakes | **Done.** Night grubs eat seedlings in the Lantern's soil. A handful at most, never the crew. |
| What the North Light does after it is lit | **Done (proposed).** It rests three nights after it is answered. Not out. |
| Reward inflation: constant toasts, fast ranks | **Done.** The story run had 2 pop-up toasts in six days (it was 40 on day one). Rank and Louie's levels are slower. |
| Hint banner covers the house and the field | **Done.** Hints are a strip above the tray; in the house they use the house's own strip. |
| Erase Everything is easy to land on | **Done.** It is in Settings. |
| Is 320 of valley right? A one-number change | **Done.** Settings has VIEW: WIDE or CLOSE. |
| Importing a Pocket Lantern save | **Done.** Settings, IMPORT A SAVE. Reads a Sprouts TV or Pocket Lantern save in the same browser. |
| Carriers "not on their target" in the story run | **Checked.** It was the test script's own helper. Fixed there; the last run has no flags. |
| All 13 thrown sprouts become gardeners | **Done.** No more gardeners than beds (five at least); the rest wait. |
| Unreached handheld code in the TV build | **Done.** Shelf, splash, boot, Lantern menu and other cartridges' hooks are removed. |
| One source, two builds | **Done inside this copy.** `build.py` writes the television build and a phone build from one source. The older copies in `alt/` and `sprouts-tv/` were left as they are, as asked earlier. |
| "See one, send one" means two things | **Done.** It is only the dab now. |
| Couch co-op | **Done as Louie.** A second controller walks Louie, barks and digs. Erin is not playable. |
| Weather or seasons | **Weather only.** About one day in five is a rain day. No seasons. |
| Photo mode | **Done.** Y. The 3D renderer draws where Will stands; A saves a PNG. |
| Louie's own day | **Done as a minute.** Louie's morning, from the beds. |
| Expeditions as a teaser | **Done.** After the ending, from the fire. |
| Buddies eating strays may need tuning | **Not touched.** It needs a hand playtest first. |
| The van jokes and the age rating | **Not touched.** Will asked for them; it is his call. |
| Bessie's rename in code | **Nothing to do here.** That is Sproutwild's code. |
| Verdicts on the proposed canon; play it on the TV | **Will's.** |

### Cutscenes

- Every story scene is 3D. Erin's welcome and the two- and three-shard beats were the last 2D ones. The project pages
  stay as 2D storybook pages.
- New scenes: three more shots on the blaze, THE JOB SITE (4), TWO LIGHTS (the ending, 8), SAVE THE DATE (4).
  25 scenes and 116 shots in all.
- Two shots that cropped the Lantern were re-framed. All story scenes were looked at on contact sheets at the TV shape.
- Erin no longer introduces herself to her fiance, and no longer speaks as someone who grew up in the valley.

### New systems

- **Scout's notebook:** a fourth Collection page, sixteen entries that fill in as the story is found out.
- **The wedding book:** six pages (a place, flowers, something old, guests, a ring bearer, light) filled by play.
- **Expeditions:** five house sprouts carry the light down a road for two days. Four come back with a postcard.
- **Night grubs:** from day three, at dusk. Thornback sees the first off. Throw sprouts at the rest.
- **Rain:** waters the beds, speeds the soil, brings snails and a frog, keeps the grubs in. Ranger forecasts it.
- **Player two is Louie**, **Louie's morning**, **photo mode**.
- **Sprouts Pocket:** the phone build.

![Scout's notebook](playtest/notebook.png)

### Tested

348 checks, all passing on the last run: `tv2.js` 48, `tv.js` 34, `pocket.js` 16, `sprouts_coast.js` 183,
`sprouts_valley.js` 50, `sprouts_story.js` 17. The story playthrough ran start to ending with no flags
(`playtest/story-run.txt`); it needed the script's help for the asks the autopilot cannot do.

### Not tested, and known weak spots

- By hand, on a television, on a phone, with a real controller, in Firefox or Safari, or by ear.
- Balance of everything new is a first guess: how many seedlings grubs take, how often it rains, the bet's eight
  berries, the wedding book's six pages, Louie's minute.
- Photo mode places people by map position in a 3D valley modelled on the map; they can stand slightly off from
  where the 2D view shows them.
- A grub raid in progress is not saved; a save loaded mid-raid has ordinary grubs.
- `sprouts_story.js` (autopilot) fails about one run in ten.
- Marcus now stands three tiles from the Lantern's soil. A at him talks; whether that gets in the way needs a playtest.

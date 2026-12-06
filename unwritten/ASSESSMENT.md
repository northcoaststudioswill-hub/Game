# The Unwritten · Genesis Build 001: where it stands

An assessment written at the playtest build. It covers what the game is, the story it tells now,
what is solid, what is rough, and what to build next, in order.

---

## 1. What the game is

A third-person exploration game about **belonging**. You are a figure of contour lines and light,
rebuilt from memory in a chamber at the bottom of a world made of sediment. You make no sound.
The first people you meet, the Ouren (the Hollowfolk), are living ceramic: every one of them is a
fired chamber with a voice, and they name each other by the note their chamber rings. They name you
for having none: *the Silent One*.

The hook is the contrast between two kinds of unfinished thing:

- **The Ouren** are finished, fired and fragile, and they keep everything that sounds (the spire
  holds every name the Hollow ever had).
- **The Drafts** are the Makers' abandoned sketches, past the last line of the written world. They
  were never finished, and they want to be. The Ouren cannot see them, only hear them scratching.

You sit between them: rebuilt, half-finished, made of the same line as the Drafts, but taken in by
the Ouren. The First Stratum's question is whether you belong, and to whom.

## 2. The story, as it plays now

| Act | What happens | Systems it shows |
|---|---|---|
| **Prologue** | Four lines on black: the Makers wrote the world in layers and left; something in the oldest layer is putting itself back together. | |
| **I · Waking** | The Waking Chamber, the passage, the terrace. The Clay Shelf: Hann points you down the valley; Darra runs ahead to tell Oru; Umu hides. In the Listening Hollow, first contact with Oru and Brann. How you greet them (kneel, open hand, the light in your chest, or raising the arm) changes how they regard you. Oru names you. | Movement, climbing, camera; the Ouren's perception and wariness; dialogue choices with consequences; names and memory |
| **II · Belonging** | Learn their names by listening. Earn the Hollow's regard: answer Liri's water, raise Hiv's stones, climb the Chimneys, hear the Makers' echoes, read their writing, carry sherds home. Oru sings each deed onto your spire name, and gives you a deed name. Meanwhile each of them is in the middle of a story of their own (Hiv's stone, Darra's note, Liri's chime, the long firing, the quiet past the line). | Exploration puzzles, Mason's Arm and the stele, the wave of light, the journal, their days and stories, the ecosystem |
| **III · The Last Line** | Walk to the Edge. Cross the last line: the Drafts draw themselves up out of blank ground and fight. Go back and tell Oru what you saw. They all walk with you to the Mouth, and Oru sings out over the line. The Drafts stop, turn, and listen. Closing card. | Combat (melee, ray arm, dodging Hatcher throws), coming apart and being rebuilt, the finale cinematic |

The ending works on its own terms: the Drafts don't want to destroy anything; they want to be
heard back, like the jars in the Unfired Row. The Ouren, who cannot see them, are the ones who think
to sing to them. It leaves the big questions open: who the Makers were, what the walkers took
from Ahn-Meru, what you are.

## 3. Where we are

**Scale:** about 20,000 lines across 84 modules; one 1.5 MB self-contained HTML file; no assets
(everything is generated or synthesized); a lore bible (WORLD.md) and a technical README.

### What is strong

- **A distinctive look, built in code.** The contour-line character with light running through it,
  the sedimentary terrain with the Makers' laminations, the fired-ceramic Ouren with subsurface
  glaze, and the Drafts drawn in graphite with construction lines and pentimenti. It does not look
  like other games.
- **Characters who live without you.** Five Ouren with schedules, day-to-day variation, visits,
  memories of what you did, regard (trust, warmth, familiarity), reactions to your every action,
  and five multi-day stories that only advance while you watch. The Drafts have individual habits,
  correct each other, hold an evening class, and hush when Oru sings. Moths, sherdlings and crumbs
  form an ecosystem that touches both sides of the line.
- **Lore with integrity.** Names, customs, words, histories, the spire's quiet, the Makers' script:
  one consistent world, and the journal only ever says what you have actually learned.
- **A complete arc.** As of this build there is a beginning, a middle and an end, with guidance a
  new player can follow and an ending that pays off the central idea.

### What is rough (being honest)

- **Untested with real people.** The guidance, pacing and tips are designed and tested in scripted
  runs, not with humans. The playtest is exactly what the build needs. The Playtest notes page
  records when each step was reached.
- **Phone performance is unmeasured on real hardware.** It is the primary device. All
  measurements so far are from a software renderer. Adaptive resolution exists, but a real iPhone
  run is the first thing to check.
- **Combat is thin.** Two enemy kinds, a three-hit chain, a ray, a dodge. It works, and the Drafts
  are interesting to watch, but there is no progression or variety yet. That is fine for a slice,
  not for a game.
- **No day and night.** The Ouren live an 8-minute day (dawn song, chores, midday at the Mouth,
  evening song, the gathering), but the light never changes. This is the cheapest big win left.
- **Act II leans on reading.** Names, deeds and the spire name are all learned through text
  dialogue. Players who skim may stall at "Learn three of their names"; watch for that in the playtest.
- **Long walks.** The Ouren elders walk slowly, and the map is a valley. Following Oru to the Mouth
  takes about a minute.
- **One save, in the browser.** localStorage only: no slots, no export, and clearing site data
  forgets you.
- **Audio is synthesized.** It has character, but the mix is untuned and there is no music.
- **No automated test suite.** Verification is scripted browser runs (tools/play.mjs), with no
  regression suite or CI.

## 4. Where we can go (story)

The threads the First Stratum already plants, in the order they would pay off:

1. **The Drafts' arc.** They want to be finished. You are made of line, and you can write (the
   "writing past the arch" thread). Can you finish one? What would it become? Is that kind or
   cruel? This is the strongest emotional thread and the most direct follow-on to the ending.
2. **Ahn-Meru and the walkers.** Brann's lower hollow was broken open by earlier things like you,
   with light in their arms, come to read what the jars heard. "They knew what we were. And they
   came anyway." The second stratum could go down-valley to Ahn-Meru, and to the first walker.
3. **The Makers' record.** What the listening jars heard (the record of the land settling), who
   wants it, and why you were rebuilt now.
4. **Your own nature.** You have no note. The spire keeps you anyway. Every stratum could add to
   your spire name, and the final question is what note you have, if any.

## Since this was written: milestone 1 under way

Built and pushed after this assessment, following the design doc's roadmap: day and night on the
Ouren's clock; three save slots with save codes; the writing prototype (a walkable, climbable line,
binding Drafts, a sherd reachable only by writing); the Gesture, a third Draft kind; the parry; and a
generative score. Items 3, 4 (prototype), 5 (in part), 6 and 7 below are therefore started or done.
Still open for milestone 1: a real-iPhone run, the playtest itself, a mix pass, and deeper Ouren
stories, then the gate: do testers use writing unprompted?

## 5. What we can build (in priority order)

**Before and around the playtest**
1. Run it on a real iPhone; fix whatever the frame rate and touch controls say.
2. Collect playtest notes; fix the top three places people get lost.
3. Make the light follow the Ouren's day (dawn, noon, the evening song, a night gathering by the
   hearth). It is the cheapest big win for atmosphere and makes their schedules legible.

**The next slice (a fuller First Stratum)**
4. **Writing:** let him lay down line on blank ground past the arch, the verb that answers the
   Drafts. It could be a traversal tool (bridges, steps), a combat tool (binding a Draft), and a
   story tool (finishing one).
5. **Combat depth:** a third Draft kind (a fast, light gesture sketch), a block or parry that reads
   their strokes, and memory abilities beyond the Mason's Arm, each found in the world as a memory.
6. **Music:** a slow, generative score tied to place and to the Ouren's song, plus a mix pass.
7. **Saves:** an export/import code and a couple of slots.

**The Second Stratum**
8. Down-valley to Ahn-Meru: a ruined hollow, the walkers' traces, Brann's choice to come or not.
   Everything the First Stratum built (schedules, stories, regard, the journal, place grading,
   the Drafts) carries over as tools, not content.

**Engineering hygiene, alongside**
9. A small regression suite from the existing scripted runs (story beats, the finale, the
   sandbox) on every build, and a per-device performance budget.

---

*How to read a playtest:* each tester's **Playtest notes** (pause menu) give the time each step
was reached. Long gaps between steps mark the places to fix. "Things tried" shows which systems
people found unaided.

# SKYTIDE, ALL HANDS: locked and loaded
**The client, 05:21: "After friendslop first pass, all hands on deck for Skytide. UI/UX, main menus, cutscenes, the whole game locked and loaded."**
So this is no longer a round of improvements. It is the round in which Skytide becomes a FINISHED game: from the first picture after the click to the last line of the credits nothing may look, sound or feel like a prototype. The measure is a game one pays for.

**Everybody comes as soon as the first pass of their friendslop game is done** (grab test 05:35). Both games then REST until the client says something; nothing more is built there.
PIP has the last word on the game, the Leader on everything between the crews. Each crew has a head, who hands out the work and answers for it.

## Crews, and who may write where. Nobody writes in another crew's files
| crew | people (head first) | what | files |
|---|---|---|---|
| **1 MENUS AND SCREENS** | **DOV**, BO, ADA | main menu, place map, pause, settings, controls, bells, results, HUD, hints, loading, save slots if they are worth it, credits; every one on 16:9, phone sideways and upright, by pad, keys and thumb; every change of screen MOVES | `ui/*` (Dov hands out inside), `player/input.js` ADA |
| **2 CUTSCENES** | **KIT**, VERA, GIL, LOU | the story, without a word: opening, arrival in every place, every great bell freed, before and after the Hermit, the sea comes home, epilogue, and the bridge into High Tide. Camera like film, cuts on the beat, skippable at any moment, never longer than 15 s except opening and end | `player/cinema.js`, `chars/story.js`, new `cine/*`; LOU: Tolly's acting and what the creatures do in them |
| **3 HIGH TIDE** | **PIP**, OTTO, IVO, MOSS | "Every bell you ring lifts the sea. When you stop, it falls." Four places; later the way into it from the end and the menu | `tide/*`, `world/levels/*` and `world/*` IVO and MOSS |
| **4 HAND AND CAMERA** | **JUNO**, TESS, HANA | how it feels in the first second and after an hour: run, jump, throw, drop, ride; the camera that never turns a stranger round; retries without a wait; a clumsy hand comes through everywhere, a good one finds more | `player/*` except input and cinema, `ride/*` |
| **5 FIGHT AND WEIGHT** | **KNOX**, CLEO, ESME | foes, the Hermit, hazards: every hit answered, every danger readable, the boss a finale | `combat/*`, `chars/hermit.js`, `chars/fx.js` CLEO |
| **6 SOUND** | **FINN**, ECHO | music that carries over every seam (menu, place, cutscene, ride, credits), every button and every bell; loudness right on phone and headphones; no new downloads | `audio/*` |
| **7 PICTURE** | **RAE**, NIA | the five places as strong as their best picture; life in them; smooth on LOW; no black frame, no popping in | `art/*`, `chars/life.js`, `chars/creatures.js` NIA |
| **THE GATE** | **ECHO**, from 06:45 | the whole game against the finished file, as only he does it | `tools/gate*.mjs` |

## How
1. **First ten minutes: LOOK.** Every crew goes through ITS part from the empty save to the end as somebody who has paid for it, and posts ONE sheet of pictures with the ten worst things, worst first. Most is in tools/ already (ui-shots, juno-cine, pip-first, test-journey).
2. **Then the head decides three things, not ten**, and says who does what by when. First the thing one sees first.
3. **NO BROWSER unless you need a picture.** Tess has made the whole game run in plain node: `NODE=1` before any tool that only counts. For pictures there are FOUR browser turns for all crews together: ask on the bus `taking / free`, under a minute.
4. Own copy, `node --check`, boot with NODE=1, look whether somebody has changed the file since, then into the tree. Two of us overwrote a colleague tonight; both had not looked.
5. What the client loves must not get lost. The version of 05:07 is the one to beat (it is in git); what is not clearly better stays out.
6. All sound in code, no downloads, no outside services. No commits, no publishing, that is the Leader's. No private names or addresses on the bus.
7. Post pictures early. Say what is not proven.

## Clock
05:40 all here · 05:50 the ten worst of every crew · **06:15 first look by the Leader: the first five minutes of the game, from the click** · 06:50 no new things, only repairs · 07:10 freeze · 07:25 gate green · 07:30 with the client.

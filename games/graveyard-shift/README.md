# Graveyard Shift

A Greybox 2 game. You are the new odd-jobber in Lantern Hollow, and you are not always a person. The Watch locked up
the five festival lanterns "where no person could reach". Earn animal shapes by deeds and bring the lanterns home.

Open `index.html` to play, or `graveyard-shift.html` (the whole game in one file, made by `python3 ship.py .`).

## How it plays

| Earned | By doing | What it is for |
|---|---|---|
| Shiba shape | Pet Mochi three times | Your first shape. Fast. |
| Rat shape | Find 3 cheese around the village | Fits through the drain in the Watch yard wall |
| Gecko grip | Bring Corin 3 herbs (ask him about the tonic) | Climb the smooth bell tower |
| Eagle shape | Find 6 signposts | Fly to the weathervane; swoop near a lantern to snatch it |
| Cat legs | Finish 2 villager errands | Higher jumps, faster sprint (optional) |

The five lanterns: the herb garden (walk), the lake rock (swim, climb), the bell tower (grip), the weathervane (eagle),
the Watch yard (rat, with two scouts and a tech who chase anything they see change shape). Tall grass west of the
yard hides you. All five wins the game.

Touch: Transform changes shape, Shift toggles grip and cat legs. Keys: N next shape, U back to human, I grip, L legs.

## How it was made

1. `python3 new_game.py graveyard-shift` in `greybox2/`.
2. The village came from the prompter: `kit.pitchToGame(pitch, 7)` (saved as `base.pitch.json`).
3. `make_game.py` keeps that village and adds the design (yard, tower, weathervane, rock, quests, dialogue).
   Change the game there, then run `python3 make_game.py`. `heights.json` is the ground height at the hand-placed spots.
4. `game.js` does three small things data cannot: puts the hero's skin on at the start, a one-time Watch warning,
   and the eagle's lantern snatch.

## What was tested (10 Dec 2026), and what was not

Played in a headless browser with real key presses, new game each time:
- A plain human cannot get under the drain (walking, crouching, rolling) or up the tower.
- Rat through the drain to the yard lantern; the crew gives chase. Grip climb to the tower lantern. Eagle snatch
  at the weathervane. Swim and climb to the lake rock. Walk to the garden lantern.
- Petting Mochi, cheese, Corin's tonic talk, the win card on the fifth lantern.
- `tests/check_game.js`: 0 problems. The one-file build boots at iPhone size, sideways and upright, with no errors.

Not tested: a real iPhone (feel of the touch buttons, frame rate), villager errands end to end, saving and loading
mid-game, and a full start-to-finish run in one sitting. The engine's play bot cannot change shape, so it only
gets the garden lantern.

Second pass (same day), so it plays as a game, not a greybox:
- Player build (engine `playmode`): building tools, the frame counter and dev keys are gone; round buttons only show
  when they do something (Transform after the first shape, Shift after grip).
- Villagers wear clothes and hair; Mochi, the rat and the eagle have fur and feathers.
- Real trees, meadow, a festival square with a fountain, stalls and props.
- Granny's opening scene after New game; each lantern brought home hangs on a square post with a short scene.
- Fixed: the one-file build froze after New game (a sign-label loop and a missing charset line).

Not tested in the second pass: a real iPhone, save/load with hung lanterns, and a full run.

Known: Dialogue's first choice is picked
by the Use button, so Corin's tonic offer is listed first.

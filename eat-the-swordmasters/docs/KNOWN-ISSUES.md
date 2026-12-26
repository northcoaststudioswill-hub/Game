# Known issues, version 1.4

Worst first. Nothing here is known to stop anybody playing.

## Not proven

- **No proper testing by people.** Everything about feel, fairness, clarity and humour is a guess backed by simulated players.
- **Real devices.** Never run by us on a real phone, tablet, Mac or controller. Speed on a real phone is estimated.
- **Sound.** Measured, not listened to. In Firefox it could not even be measured, because the test machine had no sound output there.
- **Controllers.** Four Xbox layouts that do not describe themselves (Linux and Mac, wired and wireless) were written from memory. "Show it which is which" is the way round if one is wrong.
- **Rumble.** The strengths are arithmetic. Penance and the oar feel nearly alike on paper, as do flesh and wood. Pads with one motor in Firefox blur more of them together.
- **Files from inside a viewer.** Saving a game as a file uses the page around it when there is one that offers. That was tested against a stand-in only. "Copy it out" always works.

## Difficulty

Falls in two simulated hours, version 1.4:

| Player | Falls |
|---|---|
| Good | 1 |
| Average | 3 to 5 |
| New | 4 to 6 |
| Weak | 16 to 18 |
| Complete beginner | 25 to 28 |

The last line is probably too many. The first ending comes at about 40 minutes for the best of them, and an hour and a quarter for beginners.

## Rough edges

- On a phone held sideways, two of the people met on the stair (the elder and the quitter) have the tops of their heads cut off.
- In very large windows the words that float over a fight, and the strip on a replay, do not grow with everything else.
- The longest stretch with nothing new in two hours is 5 to 7 minutes for most, now and then more.
- Evenings on the shore, and things hidden to be found, were reached less by the simulated players than anything else.
- Browsers may refuse sound or full screen until there is a click or a key. The game says so when that happens.

## For whoever works on it

- The page is 1.23 MB sent, and the tests allow 1.25. Something has to go before much can be added.
- `budget:fight` (memory made per frame) sits near its limit and fails now and then on a busy machine. It is no worse than in 1.3.
- Some page tests depend on chance and time. `test/all.mjs` runs a failure again by itself, and only calls it one if it fails twice. A failure that happens once in ten was a real fault more than once: repeat it before you dismiss it.
- `src/main.js` is long, and most collisions happen there.

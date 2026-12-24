# Half Up Front

A Mistake Bay co-op party game. Brick opens a business, half the junk is new and half is wreckage from the last one,
and it always falls down. Seven jobs, one to four players on one screen, bots in the empty seats.

Open `index.html` through any static web server. There is no build step.

- `words.js` the seven businesses, invoices, all dialogue, upgrades
- `art.js` puppets, junk and sets, all drawn in code
- `game.js` rules, bots, customers, camera. `BOT` and `TUNE` near the top set the difficulty
- `ui.js` controls and Brick's paperwork
- `sound.js` music and effects, all synthesized

Each business has its own rule (`rule` in `BIZ`, text in `RULES`, both in `words.js`). The finale cycles through all six.
- `three.min.js` three.js 0.149.0 (MIT); fonts are Bowlby One, Permanent Marker and Courier Prime

New to the lore, so it can be struck: the seven businesses, the salvage tarp, each character's move, the upgrades,
Gary's seven lines, and all the Hal and Nigel calls.

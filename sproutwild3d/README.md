# Sproutwild 3D

Will's Sproutwild as its own standalone 3D game: a third-person creature adventure in one open valley. Asked for on Dec 31 2026: "copy the
game, make this standalone, research Aniimo and Arceus, and then make the game 3D like those games". What was taken from that research (how
they play, not what is in them) is in [`docs/RESEARCH.md`](docs/RESEARCH.md).

**Play:** open [`games/sproutwild3d.html`](games/sproutwild3d.html). One file, 1.7 MB, works offline. The 2D game is untouched in `alt/`.

![The valley](docs/look.png)

## Controls

| | Phone | Keyboard and mouse | Gamepad |
|---|---|---|---|
| Move / look | left thumb / drag anywhere else | WASD / mouse | sticks |
| Throw a sprout | THROW (hold and drag to aim) | F (hold to aim) | shown on screen |
| Use, pluck, talk | USE | E | shown on screen |
| Jump, glide | JUMP (hold in the air) | Space | shown on screen |
| Dodge / sneak | DODGE / SNEAK | V / C | shown on screen |
| Become your buddy | BOND | R | shown on screen |
| Buddy moves | the four buttons: tap quick, hold strong | 1 2 3 4 | shown on screen |

## What is in it

One valley with no loading, nine areas; 32 buddies, 14 of which grow into others at level 16; six sprout kinds; sneaking, throwing light, real-time fights; seven bond abilities; Sunkeep
to build (nine buildings, jobs, crafting, three home levels); Lantern Town; four Guardians and Bottie; the 2D story from the cracked Lantern to
the ending; day and night, weather, 15 generated tunes.

![Growing](docs/growing.png)

## Status: second build, not yet played by a person

- **Nobody has played it by hand**, on a phone or a computer, and nobody has listened to the music. Everything below is by script.
- The story test jumps the player from place to place and marks the boss wins; the bosses are fought for real in their own test.
- Heaviest view on phone settings: about 370k triangles, at a fully built Sunkeep. Elsewhere 230k to 350k. The game lowers its quality by itself.
- At the level a normal player has by then, a fair bot beat every boss (38 of 38); a careless one wins some
  and loses many, worst against Stonesquire and Bottie. Each loss makes the next try easier. The fair result is easier than planned: `BT.dmg` in `battle-boss.js` is the dial.
- Fights with low-level wild buddies are short (7 to 12 seconds). Packs of three are hard for a careless player.
- In small sideways windows (under about 560 px) the buttons are tight.
- Cut trees and rocks come back when you load. House doors do not open. Extra: 14 hidden "promise stone" rings (10 petals each) that Will did not ask for.

**Decided by Will:** VOLTHARE stays yellow. The four Guardians are one of a kind and never evolve.

**Waiting for Will:** should BLOOMBOAR and AURICORN stop roaming as ordinary wild buddies; should the two starters you did not pick come back; may his opening
lines be spread out (same words). The next round's plan is [`docs/NEXT.md`](docs/NEXT.md).

## For whoever works on it next

`npm i`, then `node tools/build.mjs`. Read [`docs/CONTRACT.md`](docs/CONTRACT.md) first: what each file owns and how the parts talk.
Tests: `node tests/story.mjs early|mid|late`, `node tests/bosses.mjs 2 0 FAIR` (boss 0 to 4), `node tests/extras.mjs`. `original-2d/` is the 2D source, for reference.

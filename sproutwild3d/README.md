# Sproutwild 3D

Will's Sproutwild as its own standalone 3D game: a third-person creature adventure in one open valley. Asked for on Dec 31 2026: "copy the
game, make this standalone, research Aniimo and Arceus, and then make the game 3D like those games". What was taken from that research (how
they play, not what is in them) is in [`docs/RESEARCH.md`](docs/RESEARCH.md).

**Play:** open [`games/sproutwild3d.html`](games/sproutwild3d.html). One file, 1.6 MB, works offline. The 2D game is untouched in `alt/`.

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

One valley with no loading, nine areas; all 25 buddies; six sprout kinds; sneaking, throwing light, real-time fights; seven bond abilities; Sunkeep
to build (nine buildings, jobs, crafting, three home levels); Lantern Town; four Guardians and Bottie; the 2D story from the cracked Lantern to
the ending; day and night, weather, 15 generated tunes.

## Status: first playable, not yet played by a person

- **Nobody has played it by hand**, on a phone or a computer, and nobody has listened to the music. Everything below is by script.
- The story test jumps the player from place to place and marks the boss wins; the bosses are fought for real in their own test.
- Heaviest view on phone settings: about 430k triangles, at a fully built Sunkeep. Elsewhere 230k to 350k. The game lowers its quality by itself.
- A fair bot one level below each Guardian won every fight (2 of 2 each); against Bottie 3 of 4. A careless bot nearly always loses. Each loss makes
  the next try 15% easier.
- In small sideways windows (under about 560 px) the buttons are tight.
- Cut trees and rocks come back when you load. House doors do not open. Extra: 14 hidden "promise stone" rings (10 petals each) that Will did not ask for.

**For Will to decide:** VOLTHARE, a yellow electric hare with bolt ears, may remind people of a well-known character in 3D.

## For whoever works on it next

`npm i`, then `node tools/build.mjs`. Read [`docs/CONTRACT.md`](docs/CONTRACT.md) first: what each file owns and how the parts talk.
Tests: `node tests/story.mjs early|mid|late`, `node tests/bosses.mjs 2 0 FAIR` (boss 0 to 4), `node tests/extras.mjs`. `original-2d/` is the 2D source, for reference.

# Sproutwild 3D

Will's Sproutwild as its own standalone 3D game: a third-person creature adventure in one open valley. Asked for on Dec 31 2026: "copy the
game, make this standalone, research Aniimo and Arceus, and then make the game 3D like those games". What was taken from that research (how
they play, not what is in them) is in [`docs/RESEARCH.md`](docs/RESEARCH.md).

**Play:** open [`games/sproutwild3d.html`](games/sproutwild3d.html). One file, 3 MB, works offline. The 2D game is untouched in `alt/`.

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
| Buddy moves | the four buttons: tap quick, hold strong. They show in a fight, near a gate your buddy can open, and behind a buddy that has not seen you | 1 2 3 4 | while you are your buddy: RT RB LT LB. Beside it: D-pad |
| Throw a berry | tap the sprout button until it shows a berry | T | shown on screen |
| Stroke your buddy | stand still near it, tap Stroke, drag | E, then the mouse | shown on screen |
| Build | BUILD at Sunkeep | B | in the pause menu |

## What is in it

One valley with no loading, nine areas; 38 buddies, 14 of which grow into others at level 12; six sprout kinds; sneaking, throwing light, real-time fights; seven bond abilities; Sunkeep
to build (nine buildings, jobs, crafting, three home levels); Lantern Town; four Guardians and Bottie; the 2D story from the cracked Lantern to
the ending; day and night, weather, 15 generated tunes.

![Growing](docs/growing.png)

New in the fifth build, the living valley (the plans were [`docs/LIVING.md`](docs/LIVING.md) and [`docs/ROUND5.md`](docs/ROUND5.md)):

- **Everybody has a day of their own.** They get up, work, walk their dogs, sit down to supper in the square and go to bed. Nine new people, among them Ruby, Sav (he takes the beam), Scout and Gas Guy. Derek lives in the broken Flow Pros van.
- **Will's scenes from the 2D game are here:** the calling at the first fire, Marcus's cottage party, the buddy you lost, King Bibi's idea, the soul lamp. Sprouts can go on expeditions.
- **Supper has a chair for you,** and there is a log by the fire where Louie comes to sit.
- **Six buddies from Northeast Ohio** live in the wild: PECKLET, LUCKNUT, CODPIECE, TOADHOLE, HONKOLITH and NEIGHSAYER.
- **Big ones.** Now and then a much bigger wild buddy turns up, in a mood of its own. The guide tells you where.
- **Bottie drops in** to insult you, before and after the ending.
- **Tag in** another buddy in the middle of a fight. It arrives with a hit.
- **Take your save with you:** copy it as text in the pause menu and paste it on another device. The game also saves by itself every 20 seconds.
- **A new ending** with everybody you met in it.

![The living valley](docs/living.jpg)

New in the fourth build (the plan was [`docs/GUARDIANS.md`](docs/GUARDIANS.md)):

- **Guardian signs.** Before you light a Guardian you catch it in the wild: STONESQUIRE walking its wall, a hill that heaves itself out of the ground, a charge across the ridge, something golden watching you.
- **Arrivals.** The first time you face each one it makes an entrance. A tap, a key or a button skips it.
- **Days out.** Once lit, a Guardian comes out to play now and then: a friendly duel with STONESQUIRE, a run after PYTHORN, a flower run with BLOOMBOAR, a game of keeping still with AURICORN. Greet it once a day for a heart.
- **The IRON DOME is solid.** Three Sigils open its two gates, four and 20 calmed buddies bring it down.

![Guardian events and the Iron Dome](docs/guardian-events.jpg)

New in the third build (the plan was [`docs/NEXT.md`](docs/NEXT.md)):

- **Sneaking up pays.** Light counts more from behind, or on a buddy that is asleep or eating. Twelve kinds have habits of their own to watch. A thrown berry calls a buddy over.
- **The last sprout** ends in a column of light, and the first of each kind gets a proper meeting.
- **BOND** is a real change of body, and every grown buddy does its ability better than the small one.
- **Nine light trails**, each for one bond ability. Promise stones show hidden things nearby. Sometimes many buddies of one kind gather.
- **Friends at home** meet you at the gate and learn while you are out. Stroke your buddy, give it hearts.
- **Fights** can be won on purpose: good hits and perfect dodges knock a buddy OPEN. Light a Guardian and its whole land changes for good.
- **The keeper's book** has notes to fill in for each kind. You can choose a buddy's moves.
- 32 buddy voices, faces that change while people talk, and Wait (morning, dusk, night) at any lit post.

![Round two](docs/round-two.jpg)

## Status: fifth build, not yet played by a person from start to finish

- Everything below was checked by script and by looking at pictures. Nobody on the team has listened to the music, the buddy voices or any other sound.
- Not tried on a real phone or with a real gamepad: speed, heat, button ticks, and PLAY IN SILENT MODE.
- Nobody has gone from start to finish in one unbroken run; the story test jumps from place to place.
- A fight can go on through a castle wall if a wild buddy ends up on the other side. Walk away and it ends.
- If you win your very first fight before lighting the first post, nobody explains sneaking.
- By script no Guardian is a wall, and AURICORN is too easy. One tuning pass comes later. `BT.dmg` in `battle-boss.js` is the dial.
- The house wall south of the supper table can take a third of the picture when the camera backs into it.
- Heaviest views on phone settings: upright up to about 340k triangles. Sideways up to about 385k in Squire's Woods near the castle, over the target of 350k. The game lowers its quality by itself.
- On the smallest old iPhone size (320x568) SNEAK and the sprout counter touch the stick.
- In Crooked Hollow one giant root can fill much of an upright picture.
- Cut trees and rocks come back when you load. House doors do not open.

**The dark** (Will asked for something of Sproutwild's own): a buddy without its light is a bud that never opened. Dark leaves are folded round it, with veins in the colour of its kind. Its eyes are pale and lost, and
burn orange only when it is angry. Light opens it from the feet up. The look is in `src/actors/creatures-mat.js`.

![The dark, opening, and angry](docs/dark-buds.jpg)

**Decided by Will:** VOLTHARE stays yellow. The four Guardians are one of a kind and never evolve.

BLOOMBOAR and AURICORN no longer roam as ordinary wild buddies; Guardians have events of their own.
The Iron Dome really keeps you out of the Gloom: its gates open at three Sigils, as in the 2D game, and King Bibi drops it at four. The opening story is spread
out, same words. The two starters you did not pick will come back one day; how is still to be decided.

**Waiting for Will:** how the other two starters come back.

**Being built now:** all 24 Ohio buddies, the Rocky River, sprouts and buddies both useful at Sunkeep, six new places, favors; then Will's phone and his computer.

## For whoever works on it next

`npm i`, then `node tools/build.mjs`. Read [`docs/CONTRACT.md`](docs/CONTRACT.md) first: what each file owns and how the parts talk.
Tests: `node tests/story.mjs early|mid|late`, `node tests/bosses.mjs 2 0 FAIR` (boss 0 to 4), `node tests/extras.mjs`, `node tests/next-guardian.mjs [name|core|rules]`, `node tests/next-dome.mjs`, `node tests/r5-*.mjs`, `node tests/next-pad.mjs` (the gamepad), and the other `node tests/next-*.mjs` (`WAV=folder node tests/next-voices.mjs` saves the buddy calls to listen to). `original-2d/` is the 2D source, for reference.

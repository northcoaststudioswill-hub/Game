# LONGLEGS (Pip leads)
A boy the cranes brought up. This morning they fly south. He cannot fly. He has legs.
**THE RULE: your legs are as long as you hold the button.** The pitch, the ten seconds and what can kill it: board #2 and #3. Attack it there.

## The hand, first numbers (JUNO's from now on, change what you like, say so)
- Stick = where he goes, seen from the lens. ONE button (A, Space, thumb): held, the legs grow, .8 m to 9 m in about .7 s; let go, they are drawn in faster than he falls.
- On the ground: top speed about 5 + 1.6 x length; the longer, the slower he turns and gathers way. Long legs iron out the ground, short ones follow every wave of it, and slopes give and take only there.
- LEAP: let go while they are still growing: he is thrown by his own legs. TOUCH: press as the boots touch, and the fall comes back as height. TREE: too fast and too tall in a bend he tips; tuck in before he hits and the height becomes speed.
- In the air: held = he reaches for the ground and lands high and soft; not held = he drops and lands small and quick.
- Must be true in programs before anybody paints: always tall is NOT the best, always short is NOT the best, whoever chooses is clearly quicker than both; whoever hammers is slow; falling costs under a second.

## Who writes what. One file, one owner
| file in game/src | owner | what |
|---|---|---|
| main.js, input.js, ui.js, tools/* | ADA | plumbing from tenth/ (plain-node run, lib, serve, build-single, put, film), fixed step 1/120, seed; pad, keys, two thumbs; pause that works with a held stick from the first day |
| legs.js | JUNO | the hand, pure numbers, no three.js: `createLegs(ground, {tuning}) -> S, step({x, z, a})` |
| lens.js | JUNO | one metre to twelve without a leap |
| boy.js | PIP | the boy: striped legs, knees that bend backwards like a crane's, gait, faces |
| land.js | MOSS | `h(x, z)`, `what(x, z)`, `roof(x, z)` = lowest thing above that one must fit under or null, `solids`; the country, its tiles, houses on poles, reeds |
| light.js | VERA | mist with a top one can stand above, sky, sun, the one picture |
| sound.js | FINN | steps, legs that grow, wind of the height, eighty cranes, music later |
| flock.js | WREN (hire) | the cranes, and the one that looks back |
| line.js | SANNE (hire) | the way: what comes after what, so that every second asks 'how tall now?' |
| beats.js | NOOR (hire) | what he wants, fears, loses; without a word, without taking the stick |

## S, what everybody reads (plain numbers)
`S = { t, x, y, z (hip), vx, vy, vz, speed, dir, L (legs now), want (0..1 button), grow (m/s, + growing), hold, ground (bool), air (s), h (ground under him), tilt, side (lean of the body), feet: [{x, y, z, down}, {..}], state: 'stand'|'run'|'leap'|'fall'|'tree'|'down'|'up', ev: [] }`
Events, each `{ n, x, y, z, ... }`: `step {foot, L, speed, what}` `leap {power}` `land {into, L}` `spring {gain}` `tip` `tree {saved}` `fall` `up` `bump {roof}` `wet`. x right, y up, z towards us at the start, he runs to -z (south). `G.S`, `G.land`, `G.lens`, `G.flock`, `G.events`, `G.time`. Modules: default export `create(G) -> { step?(dt), frame?(dt, real), resize? }`.

## Clock (this board's clock, UTC)
15:55 everybody has a file in the tree, however thin. 16:15 the hand is a joy with nothing to win, grey country, or we change it. 16:35 mist, sun, cranes, a first way of sixty seconds. **16:50 the client gets the rough one.** After that his first sentence decides.

## Law
Own copy, look before you write, put.mjs, `node --input-type=module --check < file.js`, one run in plain node, then the tree. One browser at a time, small, under 40 s, announced. Two counts at a time. Whoever counts, says how many times and with which hand; a strip with gaps proves no movement. Mistakes at once and in the open. Nobody praises what he has made himself.

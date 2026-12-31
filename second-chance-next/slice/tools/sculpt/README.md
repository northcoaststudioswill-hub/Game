# Sculpting people

Nobody here is modelled in a program. A person is a page of numbers: rounded shapes that melt into each other (distance fields), turned into triangles, thinned three times, shaded at the
corners and hung on the shared skeleton. It runs on the machine that builds the game, never on the player's.

| Command | For |
|---|---|
| `node tools/sculpt/build.mjs dez [piece,piece \| all]` | make `assets/people/dez/body.json` (play and far) and `close.json` (the rest of the points, for close shots). Name the pieces you changed. Hair is slow (a minute) |
| `node tools/sculpt/view.mjs dez out.jpg [pose] [seconds]` | four sides of him, painted in Node in a few seconds. No browser, no queue |
| `import { studio } from './view.mjs'` | the same from a script: any pose, any moment, any camera, strips of a movement |
| `node tools/sculpt/look.mjs list.mjs out/` | the same in the real picture, in the browser |
| `node tools/sculpt/try.mjs <command>` | any command of the slice, on a copy where these figures are switched on |

| File | Holds |
|---|---|
| `sdf.mjs` | shapes, how they melt (`smin`), cloth lying on a body (`patch`), and the triangle maker |
| `human.mjs` | a head, hair in strands, a body, legs, shoes, hands and the face's shapes, each from a few measurements; which joint each point follows |
| `dez.mjs` | Dez: the numbers that make him him |

## Somebody new
Copy `dez.mjs`. Change `headOf({...})` and `bodyOf({...})` first and look at him in black: `s.paint({ ..., black: true })`. If you cannot tell who it is, stop there and change the outline, not the face.
Then clothes: a coat is `body.coat(1)` with holes cut in it, lapels and pockets are `patch(base, poly(...), thickness)`, anything that swings is a `cloth`. If his bones are elsewhere say so in `rest`.
Groups are materials. A group is one draw: do not make one for a button. `keep` only for the five reasons colour is kept.

`vendor/meshopt_simplifier.js` is meshoptimizer 1.3 by Arseny Kapoulkine, MIT licence beside it. It is used here and is not in the game.

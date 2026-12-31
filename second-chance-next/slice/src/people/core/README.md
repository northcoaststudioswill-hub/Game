# Figures

Everybody in the game is made here. `install.js` lists what a figure can be asked to do; `src/people/index.js` holds the promise to the other departments.

| File | Holds |
|---|---|
| `skeleton.js` | the 56 joints everybody shares, and how a leg or an arm reaches a point |
| `poses.js` | about sixty poses and moves, what hands do, finger shapes. Data poses: `content/poses/<name>.json` |
| `feet.js` | feet that stay down until their turn comes, stairs, ladders, hands on things |
| `hands.js` `face.js` `cloth.js` | fingers; feelings, eyes, mouth shapes from spelling; coats and scarves |
| `kit.js` | the plain body made from a cast entry's `spec`, for anybody not sculpted yet |
| `body.js` | the file format of a sculpted body |
| `figure.js` | puts them together, once a step |

## Giving somebody a body

1. Write a recipe with `tools/sculpt` (see its README). It writes `assets/people/<cast id>/body.json` and `close.json`.
2. That is all. A figure whose cast id has a `body.json` wears it as soon as it has arrived; until then, and in Node, it wears the kit.
   `"body": "otis"` in a spec makes somebody else wear Otis's.
3. A body may rest its joints elsewhere (`rest`), so a short wide man has short wide bones. It may not have other joints.
4. How somebody **stands** is as much his outline as his coat: give him poses of his own with `addPose`, or in `content/poses`.

Look at anybody with `?room=people&who=otis&pose=run`, or many pictures at once with `node tools/sculpt/look.mjs`.

# The cast

Everybody but Dez: Otis, Mr. Tally, Teddy, Iggy, the two at the satchel, the big man, the third witness and the red coat.

| Where | What |
|---|---|
| `index.js` | the promise, and a person living: poses, hands, looking, walking, talking |
| `figure.js` | a body: bones, hands and feet that reach a point, coats, things held, detail, being stopped |
| `slots.js` | every number a body is posed with, and how a shared pose becomes those numbers |
| `who/*.js` | each person: how they stand, what their hands do, what they carry, how they walk. **This is where to change acting** |
| `sculpt/*.mjs` | how each body is made. Never shipped. **This is where to change a face, a coat or a hat** |
| `assets/people/cast/*.json` | the bodies, written by `sculpt`. Never edited |

    sh src/people/cast/sculpt/all.sh otis teddy          make bodies again (no names: everybody, about two minutes)
    node tests/cast/sheet.mjs shapes.png                 all of them as black shapes, and how much every two share. No browser
    node tests/cast/look.mjs out.jpg '[{ "who": "otis", "hands": "work", "turn": 20 }]'       pictures. Every option is at the top of the file
    node tests/cast/draft.mjs out.jpg shots.json         the same shots drawn in Node, in a second. For working; judge with look.mjs
    node tests/run.mjs --logic tests/cast                the tests

**Outline first.** A new coat or stance is looked at in `sheet.mjs` before anything else. In that minute the big man's outline is evidence: one leg out and straight, hat off and held flat,
a watch under it, a stick on his arm. A test holds him to it.

**A person in numbers.** `person({...})` in `sculpt/kit.mjs` takes joints, girths and a face of about forty numbers; `wear.mjs` has coats, collars, skirts, hats and things to hold. He is
sculpted with his arms out; the skeleton remembers that. Things he may hold are part of his one mesh, each on a joint `p_<name>`, and shrink to nothing when he has not got them.

**Acting.** `still` is fear: hands stop, breath gets quick and shallow, the brows go up in the middle. Use it for nothing else. Each `hands` name means what that person does: `work` is a cloth and
a bowl for Otis, a strap for Iggy, a pen for Mr. Tally, a paper folded smaller and smaller for Teddy, somebody's satchel and somebody's teeth for the two of them.

## Known

- Up close (nearer than about 70 cm) lids and lapels show their triangles. Nobody is meant to be seen from there.
- When a pose is cut to rather than blended, a hand can pass through a coat for a few frames.
- In full colour (the `memory` and `stage` layers) skin goes orange under a warm lamp. Nobody of mine is in a memory yet; their paint was judged in black and white.
- Mr. Tally on his bench in that minute is very dark: he needs a light of his own there, or his page does.
- Never seen on a real graphics card or a phone.
- Fingers move in three groups (thumb, first, the other three), so nobody can count on them.

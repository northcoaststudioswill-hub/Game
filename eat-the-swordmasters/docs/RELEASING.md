# Before it goes public

Nothing has been put in any store, and no account has been made anywhere. These are the owner's to decide or do.

## Decide

| What | Now | Where it goes |
|---|---|---|
| Name in the credits | Blank, and the game says nothing about it | `MAKER` near the top of `src/shipwords.js` |
| Where, and free or paid | Not decided. itch.io, free at first, was suggested: it is the easiest place to get real players | The store |
| Licence | All rights reserved (`UNLICENSED` in `package.json`). Ask before letting others reuse it | `package.json`, and a `LICENSE` file if it is to be open |
| Contact address and support | None | Store page |
| Age rating | None. There is no blood. There is cartoon sword fighting, eating people made of shell and string, and some sadness | Each store asks its own questions |

## Say

- **It was made with AI.** The code, writing, pictures, music and sound were produced with an AI system working to the owner's direction. Many stores ask about this when you upload. Check the current rules of each one and answer truthfully.
- **It was tested by machines.** If it goes out before people have tried it, call it early.

## Do

1. Have people play it first. See `HANDOFF.md`.
2. Set `MAKER`, and check the words in `NEWS` and `NOTE` in the same file are still true. Change `VERSION` there, in `package.json`, and `seen` in `tools/store.mjs`.
3. `npm test`, then `npm run build`. If the address is known, `SITE=https://your.address npm run build` puts it in link previews.
4. Take new pictures if anything looks different: `node tools/store.mjs cover`, `shots`, `trailer`, `page`. Look at every one: a robot is playing, and now and then it misses the moment. `node tools/store.mjs shots 13-` takes one again by its number.
5. Upload:
   - **itch.io**: make an HTML project, upload the zip of `2 Put it online`, tick "This file will be played in the browser". Allow full screen. 1280 by 720 is a good size.
   - **Your own site**: upload the folder's contents as they are. It must be served over https for installing and offline play to work.
   - **Desktop stores** such as Steam need it wrapped as an application first. That has not been done.
6. Open what you uploaded in a private window, on a computer and on a phone, with sound, before telling anybody.

## What comes from other people

| What | Licence |
|---|---|
| three.js | MIT |
| Dela Gothic One, Familjen Grotesk (typefaces) | SIL Open Font License 1.1 |

Their licences are in `LICENCES.txt` beside each version of the game, and in the credits. Keep them there. esbuild, eslint, prettier and Playwright are only used to
make and test the game, and are not in it.

The game sends nothing to anybody and has no adverts, purchases, accounts or tracking.

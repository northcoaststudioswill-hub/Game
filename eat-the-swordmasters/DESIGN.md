# Eat the Swordmasters: how to work on it

The player is a slimy tentacled thing from the tide. A swordmaster drowned in it, it ate them, and now it knows one cut.
It climbs a stair of five floors, beats a master on each, and eats or spares them. Will, who owns the game, likes it. Do not change
what it is; make it deeper, richer and better made. He plays on a computer and in the Claude app on a phone.

## Rules that never bend
1. Every attack glints, then lands `sim.glint` seconds later, exactly on its ground mark. Gold can be parried, red must be dodged.
2. The camera is never the player's job.
3. Nothing has a human skeleton. Bodies are tentacle, shell, stilt, bell, string. Movement is planted feet, strands and springs.
4. Flat print look: ink outline, two tones with a halftone edge, one bold palette per floor. No bloom, no realism, no murk. Fighters must read instantly against the floor.
5. The rules (`src/sim.js`, `src/run.js`, `src/data.js`) import nothing from the DOM or three.js, so bots can play them in node.
6. Original work only: no names, characters, music or looks taken from an existing game or story.
7. One self-contained `dist/index.html`: no external requests, no alert/confirm/prompt, audio and fullscreen only after a click, localStorage in try/catch. Old saves (`eat-the-swordmasters.v1`) must keep loading: add fields, never rename.
8. Everything works with keyboard and mouse, gamepad, and touch, at 390x844, 740x360 and 1280x720. Tap targets 44px, no text under 13px.

## This round: deeper and more rewarding
Will's words: "keep building this game out more and more and more and make it deeper and more rewarding."
Deeper means more to discover, combine and master, not more menus or more text. Rewarding means every hunt, won or lost, leaves you
with something you can feel, and you always know one thing you want next. Never timers, daily chores, currencies for their own sake,
or numbers that only make old content easier. New power should open a new way to play.
- `src/deeds.js` is the one record of what the player has done, per hunt (`run.deeds`) and ever (`led().deeds`), plus `led().lastHunt`.
  Read it, add keys to it, and do not keep a second tally.
- Save keys by owner: growth `led.grow`, sword mastery `led.mast`, deeper stair `led.tide` and `run.tide`. Everything survives `src/save.js`.
- Other people's new things arrive at merge, so iterate over the tables (MUTATIONS, DEEP, BLADES, TECHS, MASTERS, STRANGERS, TALK) and
  cope with ids you have never seen.
- `node test/all.mjs` runs the whole suite in about a minute (3 processes): use it before you finish, not while iterating. Add your
  checks to it. Run single tests while you work.

## Voice
Dry, brief, tender. Things are strange and nobody remarks on it. Jokes come from people being themselves, never from winking.
Short sentences. No exposition, no lore names to memorise, no em dashes. Read `HEARD`, `POOLS` and `STRANGERS` in `src/data.js` for the pitch.

## Testing
You cannot play it in real time, so prove things:
- `node build.mjs`, then `node test/shots.mjs 'tag:js'` for screenshots (they land in `out/`). `G` is `window.__ets`; `adv(n)` steps n frames. **Look at the pictures** with the Read tool. A thing you have not looked at is not done.
- `node test/bot.mjs 24` for balance: better skill must do better, every difficulty finishes, `new @ swim` dies about 1 to 3 times a run.
- `node test/play.mjs eat|spare|rush good swim 55` plays the real page; `FROM=3` starts at floor 4. `node test/input.mjs`, `node test/audio.mjs`.
- Four agents share 4 cores. Run at most two test processes at once, each under a minute, always with `timeout`.

## Sharing the code
Work only in your own worktree and branch. Commit often with plain messages. Do not push, do not merge, do not publish, do not touch other folders.
Do not commit `dist/`: leave it as it was (`git checkout -- dist` before you commit). Run `npx prettier --write` on files you changed.
Prefer new files over growing shared ones, and keep edits to `src/main.js` and `src/index.html` small and grouped, because all four branches get merged.
When you finish, reply with: what a player will notice, what you verified and how, what is still weak, and any merge notes. Be honest about what is weak.

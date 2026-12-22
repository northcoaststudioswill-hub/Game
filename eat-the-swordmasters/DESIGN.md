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

## This round: the big one
Will asked for "a massive super upgrade". Everything he has said so far, which outranks anything below:
- What he loves most is "the swords and how they hit". Never dull it.
- The hero should be "really slimy". He has asked for this from the start.
- He hated bodies that looked amateur (human arms and shoulders), a game that was hard to control, and not knowing what to do.
- "Take risks." "Don't be forced into a box." "Deeper and more rewarding." He likes this game as it is: grow it, do not replace it.

Nobody has told us yet whether the last round was too much at once. So: every new thing must arrive when a player is ready for it, one
at a time, and explain itself by being used. If a first-time player can see it in their first two hunts, it needs a very good reason.

Four pieces are being built at once, each in its own branch:
- **road**: a second journey, along the coast. Save key `led.road`, `run.road`.
- **kid**: the student you raise. `led.kid`, `run.kid`.
- **ring**: duels, trials, replays, the picture book. `led.ring`.
- **slime**: the hero's body, the look of everything, pacing, phones, speed. `led.pace`.

What went wrong last time when four branches met, so do not repeat it:
- Two people used the same field on the same object for different things (`squid.worn`). Prefix fields you add to shared objects.
- A local variable hid an import (`D`), and renamed parameters left dead names behind. `npx eslint src` catches undefined names: run it.
- Tests pressed once where two presses were now needed. Write tests against outcomes, with loops, not exact press counts.
- Tuning foes for one mode broke another. If you change a shared number, run `test/deep.mjs` and `test/bot.mjs` too, and say so.
- `src/main.js` is where everything collides. Hook in with one object made once (see `depths`, `grow`, `pay`) and one-line calls.
`src/deeds.js` stays the one record of what the player has done. `node test/all.mjs` must pass before you finish: 330 checks today.

## When things turn up
`src/unfold.js` is the one table of what a player meets and in what order. Nothing new shows before its turn, one idea at a time, and a save
from before never loses what it had. To add a feature:
1. One line in `STEPS`: `{ id: 'road', at: 'home', when: (c) => c.homes >= 5, since: 2 }`. `at` is where it can first turn up: `room`, `grow`,
   `door` or `home`. Put it where it belongs in the order: when two are ready, the higher one goes first and the other waits a beat.
2. Ask `unfold.has('road')` in `main.js` (or pass `has: (k) => unfold.has(k)` to your object) before you show anything of it.
   `unfold.fresh('road')` is true at the moment it opens, so put it in front of them then. An id that is not in the table is always on.
Then run `node test/unfold.mjs`, and `node test/hunts.mjs new` to read the log of what a new player meets, hunt by hunt.
Aim for nothing at all in the first two hunts, and at most two new things in any later one.

## Panels and bodies
- `src/ui.css` comes last and wins. A new panel is a `.panel` holding `.in` or `.sheet`, with `.pick`, `.opt` or `.big` to choose from, one `.btn`
  for what you most likely want and `.btn.alt` for the rest. Leave sizes, edges, shadows and focus to it. No inline colours on buttons.
- Any `Squid` is slime. `you.goo.shove(x, y, z)` pushes the soft part, `goo.string(A, B)` ties a string between two moving places,
  `goo.swallow(shape, colour, size)` puts something in it. What the head wears follows the head by itself.
- On a dark floor marks have a pale edge. After changing any floor or body colour run `node test/colour.mjs`.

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

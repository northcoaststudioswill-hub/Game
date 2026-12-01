# DREAMSTATE: map for Claude

A first-person dream simulator built as a Greybox 2 game. Read README.md for what it is; this is how to work on it.

- `src/` is the source: one file per dream system, joined into `game.js` by `python3 build.py` (order: `src/ORDER`).
  Never edit `game.js` by hand. `greybox.js` and `vendor/` are this game's copy of the engine: do not edit them
  (engine changes belong in `../../greybox2/`).
- The dream layer runs on `window.greybox.gb`: it joins the engine's phases (`gb.phase('react' | 'camera' | 'ui', ...)`),
  uses level solids (`gb.level.box/ramp/pit`, with their meshes hidden), the hero (`gb.hero.hero`), input actions
  (`gb.input.action`) and the engine's camera yaw, which drives her movement. Its own registry is `DS.module(name, (ds) => ...)`;
  modules reach each other as `ds.name`. In the browser it is `window.dreamstate`.
- `game.greybox.js` switches every engine kit off (the dream needs only core and body) and turns batching off.
- Places are written only with the builder (`ds.build.makeWorld`), so any place can also be built as a miniature.
  Positions are metres; the room is -70..70. A place's ground is its own (the engine floor is hidden).
- Everything random comes from `rngOf(...)` streams keyed by the dream seed, so a seed replays. Use them, not Math.random,
  for anything that shapes the dream (Math.random is fine for sound texture).
- The psyche is saved in localStorage under `dreamstate-psyche-v1`. Hidden variables are never shown outside dev mode.

Checking a change: `python3 build.py`, then `node tests/smoke.js`, then look at it. In Playwright:
`greybox.test.hold()`, `dreamstate.director.startDream(seed, { place })`, `greybox.test.seconds(6)`,
`greybox.test.step(1, { render: true })`, screenshot, at iPhone size too. The developer panel (`?dev`) can force places,
traits, anomalies and beings.

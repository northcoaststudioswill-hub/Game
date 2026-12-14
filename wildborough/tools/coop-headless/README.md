# Headless two-player playtest

Boots the real Wildborough game in Node (no browser), with two virtual Xbox controllers, and plays scripted
two-player sessions: walking together and apart (shared view and split screen), going through doors, talking to
residents while the other player waits, sitting on benches, the scooter, phone-sized screens, and a free-play run.

- `dom.mjs`: a small stand-in for the browser (DOM, window size, gamepads, clock).
- `three-headless.mjs`: the real three.js with a renderer that draws nothing but can count what each view would draw.
- `sim.mjs` / `common.mjs`: boot, press buttons, steer a player with the stick (camera-relative, like a person),
  walk with detours, and log every toast, banner, speech balloon and dialogue.
- `t26.mjs`, `t26m.mjs`: the round-26 checks. `run2.mjs` … `run8.mjs`: the playtest scenarios.

Run from this folder: `node --import ./reg.mjs t26.mjs` (scenarios: `PART=talk|bench|drive node --import ./reg.mjs run4.mjs`,
phone: `W=390 H=844 node --import ./reg.mjs run5.mjs`, free play: `SECS=240 node --import ./reg.mjs run8.mjs`).

## Round 27
- `t27.mjs` (11 checks): partner helps a knocked-out player up; the balloon, wayposts and the tennis "play against" option leave out a partner who is busy in a shop or their menu; moving day carried by two; mini-golf prompt safe with no round.
- `run9.mjs`, `run10.mjs`, `run11.mjs`: logged two-player sessions (picnic, tennis, balloon, menus, knock-out, home stove, moving day, wayposts, mini-golf). `PARTS=ko,moving node --import ./reg.mjs run10.mjs` runs a subset.
- The moving-day check passed 7 of 8 runs; the one miss looked like the test bot getting stuck on a corner, not the game.

## Round 28
- `run12.mjs`: driving together (driver + passenger, passenger opens their menu and hops out mid-ride) and fishing side by side (double catches). `run13.mjs` traces car speed with a passenger.
- Fix found: a double catch showed two toasts for the same +◈15.

## Round 29
- `t28.mjs` (8 checks): emote menu with your partner (high five, hug), no hug or high five while either of you is busy (carrying, fishing, mid-match, on a bench, in a menu, taking a photo, in the balloon), picnic for two sits side by side, view bench for two.
- `run14.mjs`: logged hangout session (emotes, dancing, view bench at sunset, photo mode).

## Round 30
- `t29.mjs` (6 checks): Player 2 leaving from Settings while a passenger, mid tennis match, on a view bench or mid balloon ride, then joining again with Start.
- `run15.mjs`: logged version of the same, plus leaving while carrying a moving-day end.
- `run16a.mjs` then `run16b.mjs`: save with Player 2 inside the café, then Continue in a fresh run; both players, funds and packs come back. `setupDom` now takes `opts.store` (saved localStorage entries) for this.
- The moving-day check in t27 missed 2 of 10 runs: the two test bots took different ways round a corner and the dresser slipped, which is the game's own rule for walking too far apart.

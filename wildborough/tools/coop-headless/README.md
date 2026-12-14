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

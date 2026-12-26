// tull. Does the picture get cheaper by itself on a slow phone? Pretend devices, no browser. node --import ./test/three-hook.mjs test/pace.test.mjs
globalThis.window ??= globalThis; globalThis.addEventListener ??= () => {}; globalThis.localStorage ??= { getItem: () => null, setItem() {}, removeItem() {} };
const { pace, govern, setLadder } = await import('../offseason/js/cull.js'); setLadder(false); const STEPS = [1.75, 1.4, 1.15, .95, .8, .66];
// frame = cpu + gpuFixed + perPixel * ratio^2, then rounded up to the screen's refresh, like a real phone
const vs = (ms, hz) => Math.ceil(ms / (1000 / hz) - .02) * (1000 / hz);
for (const [name, dpr, step, hz, cost, want] of [
  ['fast desktop', 1, 0, 60, () => 6, 0], ['flagship phone', 3, 1, 60, r => 3 + 4 * r * r, null], ['mid phone', 2.6, 1, 60, r => 5 + 9 * r * r, null], ['slow phone', 2, 1, 60, r => 7 + 14 * r * r, null], ['very slow', 2, 1, 60, r => 10 + 30 * r * r, null],
  ['locked to 30 fps', 3, 1, 30, () => 8, null], ['dying, 3 fps', 1, 1, 60, r => 60 + 300 * r * r, null], ['CPU bound', 2, 1, 60, () => 30, null], ['hot after a minute', 2.6, 1, 60, (r, t) => (t > 60 ? 1.8 : 1) * (4 + 5 * r * r), null]]) {
  Object.assign(pace, { step, held: false, log: [], ms: 0, dpr, buf: [], tried: 0, burnt: new Set(), calm: 0, poor: 0 }); let t = 0, settle = 0, r = Math.min(dpr, STEPS[step]), first = 0, n = 0, late = 0, flips = 0;
  while (t < 180) { let ms = vs(cost(r, t), hz) * (Math.random() < .02 ? 3 : 1); if (Math.random() < .002) ms = 400; t += ms / 1000; if (!first) first = ms; const k = govern(ms); if (k) { flips++; r = k; settle = t; } if (t > 120) { n++; late += ms; } }
  console.log(name.padEnd(20), `start ${first.toFixed(0)} ms -> ${(late / n).toFixed(0)} ms, ratio ${r.toFixed(2)}, ${flips} changes, last at ${settle.toFixed(0)} s  [${pace.log.slice(0, 7).join('; ')}]`);
}
process.exit(0);

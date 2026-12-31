// tull. Does the picture get cheaper by itself on a slow phone? Pretend devices, no browser. node --import ./test/three-hook.mjs test/pace.test.mjs
globalThis.window ??= globalThis; globalThis.addEventListener ??= () => {}; globalThis.localStorage ??= { getItem: () => null, setItem() {}, removeItem() {} };
const { pace, govern, setLadder } = await import('../game/js/cull.js'); setLadder(false); const STEPS = [1.75, 1.4, 1.15, .95, .8, .66];
// frame = cpu + gpuFixed + perPixel * ratio^2, then rounded up to the screen's refresh, like a real phone
const vs = (ms, hz) => Math.ceil(ms / (1000 / hz) - .02) * (1000 / hz);
for (const [name, dpr, step, hz, cost, want] of [
  ['fast desktop', 1, 0, 60, () => 6, 0], ['flagship phone', 3, 1, 60, r => 3 + 4 * r * r, null], ['mid phone', 2.6, 1, 60, r => 5 + 9 * r * r, null], ['slow phone', 2, 1, 60, r => 7 + 14 * r * r, null], ['very slow', 2, 1, 60, r => 10 + 30 * r * r, null],
  ['locked to 30 fps', 3, 1, 30, () => 8, null], ['dying, 3 fps', 1, 1, 60, r => 60 + 300 * r * r, null], ['CPU bound', 2, 1, 60, () => 30, null], ['hot after a minute', 2.6, 1, 60, (r, t) => (t > 60 ? 1.8 : 1) * (4 + 5 * r * r), null]]) {
  Object.assign(pace, { step, held: false, log: [], ms: 0, dpr, buf: [], tried: 0, burnt: new Set(), calm: 0, poor: 0 }); let t = 0, settle = 0, r = Math.min(dpr, STEPS[step]), first = 0, n = 0, late = 0, flips = 0;
  while (t < 180) { let ms = vs(cost(r, t), hz) * (Math.random() < .02 ? 3 : 1); if (Math.random() < .002) ms = 400; t += ms / 1000; if (!first) first = ms; const k = govern(ms); if (k) { flips++; r = k; settle = t; } if (t > 120) { n++; late += ms; } }
  console.log(name.padEnd(20), `start ${first.toFixed(0)} ms -> ${(late / n).toFixed(0)} ms, ratio ${r.toFixed(2)}, ${flips} changes, last at ${settle.toFixed(0)} s  [${pace.log.slice(0, 7).join('; ')}]`);
}
// a PC on 'auto': starts on Medium with the title up, five seconds later the player presses Enter and nothing may climb after that
const { G } = await import('../game/js/state.js'); setLadder(true); const D = [['ultra', 1.5], ['high', 1.25], ['high', 1], ['medium', 1], ['low', 1.4], ['low', .95], ['low', .66]], COST = { ultra: 1, high: .62, medium: .38, low: .2 };
for (const [name, full, hz] of [['strong PC, 60 Hz', 9, 60], ['mid-range PC, 60 Hz', 21, 60], ['weak laptop, 60 Hz', 55, 60], ['strong PC, 144 Hz', 9, 144]]) {
  G.mode = 'title'; Object.assign(pace, { step: 3, held: false, log: [], ms: 0, dpr: 1, buf: [], sum: 0, tried: 0, burnt: new Set(), calm: 0, poor: 0, skip: 0, huge: false }); let t = 0, up = 0, was = 3; const seen = [D[3][0]];
  while (t < 90) { if (t > 20) G.mode = 'play'; const r = Math.min(1, D[pace.step][1]), ms = vs(3 + full * COST[D[pace.step][0]] * r * r, hz); t += ms / 1000; govern(ms); if (pace.step !== was) { if (D[pace.step][0] !== D[was][0]) { pace.skip = 1500; if (pace.step < was && G.mode === 'play') up++; } was = pace.step; seen.push(D[was][0] + ' at ' + t.toFixed(0) + ' s'); } }
  console.log(name.padEnd(20), 'ends on', D[pace.step][0], 'at', vs(3 + full * COST[D[pace.step][0]], hz).toFixed(0), 'ms,', up, 'climbs while playing  [' + seen.join(', ') + ']');
}
process.exit(0);

// How long the game's own thinking takes per frame (no drawing), system by system. node --import ./reg.mjs framecost.mjs [n]
import { start } from './common.mjs';
const NOW = () => Number(process.hrtime.bigint()) / 1e6; // (the harness fakes performance.now)
const S = await start({}), g = S.g, T = {}, N = +(process.argv[2] || 900); g.state.day = 9; g.state.hour = 11; g.bus.emit('newDay', 9); g.npcs.placeAll(true); S.place(0, 8, 24); S.place(1, 30, 28); S.step(200);
for (const k of Object.keys(g)) { const o = g[k]; if (o && typeof o === 'object' && typeof o.update === 'function' && !Array.isArray(o)) { const f = o.update.bind(o); T[k] = 0; o.update = (...a) => { const t = NOW(), r = f(...a); T[k] += NOW() - t; return r; }; } }
const all = []; for (let i = 0; i < N; i++) { const t = NOW(); S.step(1); all.push(NOW() - t); if (i % 100 === 0) g.state.hour = 11; } all.sort((a, b) => a - b);
console.log(`per frame: middle ${all[N >> 1].toFixed(2)} ms, slowest 1% ${all[Math.floor(N * 0.99)].toFixed(1)} ms, worst ${all[N - 1].toFixed(1)} ms`); console.log(Object.entries(T).sort((a, b) => b[1] - a[1]).slice(0, 12).map(([k, v]) => `${k} ${(v / N).toFixed(3)}`).join(', ')); process.exit();

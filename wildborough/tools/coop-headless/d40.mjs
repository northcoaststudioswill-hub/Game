// Round 40 probe: a day in town. How often do residents stand inside one another, and how often do they get stuck
// and hop? Samples every visible resident in the world each frame.
import { start } from './common.mjs';
const S = await start({}); const g = S.g, out = S.out;
const N = g.npcs.list; const hours = +process.env.HOURS || 4; g.state.hour = +process.env.H0 || 8;
S.place(0, 6, 22, 0); S.place(1, 8, 22, 0);
const overlap = new Map(), hops = new Map(), still = new Map(); let frames = 0; const prev = new Map();
const end = g.state.hour + hours; let lastH = g.state.hour;
while (g.state.hour < end && g.state.hour >= lastH - 1) { lastH = g.state.hour;
  S.step(1); frames++;
  const vis = N.filter((n) => n.visible && n.loc === 'world' && n.lod < 2);
  for (let i = 0; i < vis.length; i++) for (let j = i + 1; j < vis.length; j++) { const a = vis[i], b = vis[j], d = Math.hypot(a.pos.x - b.pos.x, a.pos.z - b.pos.z); if (d < 0.55) { const k = [a.id, b.id].sort().join('+'); overlap.set(k, (overlap.get(k) || 0) + 1); } }
  for (const n of vis) { const p = prev.get(n.id); if (p) { const m = Math.hypot(n.pos.x - p[0], n.pos.z - p[1]); if (m > 0.4 && m < 3) hops.set(n.id, (hops.get(n.id) || 0) + 1); } prev.set(n.id, [n.pos.x, n.pos.z]); }
}
const secs = frames / 60; out(`simulated ${secs.toFixed(0)} s of frames, hour now ${g.state.hour.toFixed(2)}`);
const ov = [...overlap.entries()].sort((a, b) => b[1] - a[1]); out(`pairs standing inside each other: ${ov.length}, total ${(ov.reduce((s, [, v]) => s + v, 0) / 60).toFixed(0)} s`); for (const [k, v] of ov.slice(0, 12)) out(`  ${k} ${(v / 60).toFixed(1)} s`);
const hp = [...hops.entries()].sort((a, b) => b[1] - a[1]); out(`hops (jumps over 0.4 m in one frame): ${hp.reduce((s, [, v]) => s + v, 0)}`); for (const [k, v] of hp.slice(0, 8)) out(`  ${k} ${v}`);
out('errors ' + (g.playtest.errors.length + S.errors.length)); process.exit(0);

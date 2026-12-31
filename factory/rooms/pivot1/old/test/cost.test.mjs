// tull. What one frame of JavaScript costs, per module, all bots, guards and animals awake. No browser, no GPU: add drawing on top.
// node --import ./test/three-hook.mjs test/cost.test.mjs [minutes=6] [--save]      The same seeded game runs three times and each frame keeps its fastest time per module: a real spike shows up in all three, a stolen core does not.
import { spawnSync } from 'node:child_process'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
const kid = process.env.COST_OUT;
if (!kid) {
  const m = process.argv[2] || '6', outs = []; for (let k = 0; k < 3; k++) { const f = path.join(os.tmpdir(), `cost-${process.pid}-${k}.json`); const r = spawnSync(process.execPath, ['--import', new URL('./three-hook.mjs', import.meta.url).href, new URL(import.meta.url).pathname, m], { env: { ...process.env, COST_OUT: f }, stdio: ['ignore', k ? 'ignore' : 'inherit', 'inherit'] }); if (r.status) process.exit(r.status); outs.push(JSON.parse(fs.readFileSync(f))); fs.unlinkSync(f); }
  const names = outs[0].names, N = outs[0].t.length / names.length, same = outs.every(o => o.end === outs[0].end), sum = {}, max = {}, o4 = {}, fr = [], sp = [], at = {};
  for (let i = 60; i < N; i++) { let all = 0; const row = []; names.forEach((n, j) => { const c = Math.min(...outs.map(o => o.t[i * names.length + j])); all += c; sum[n] = (sum[n] || 0) + c; if (c > (max[n] || 0)) { max[n] = c; at[n] = i; } if (c > 4) o4[n] = (o4[n] || 0) + 1; if (c > 1.5) row.push(n + ' ' + c.toFixed(1)); }); fr.push(all); if (all > 4) sp.push([(i / 30).toFixed(1) + ' s', all.toFixed(1) + ' ms', row.join(', ')]); }
  fr.sort((a, b) => a - b); const q = k => fr[Math.floor((fr.length - 1) * k)].toFixed(2); console.log(`three runs ${same ? 'identical' : 'NOT identical, spikes may be missed'}`); console.log(`frame ms: median ${q(.5)}  p95 ${q(.95)}  p99 ${q(.99)}  worst ${q(1)}   over 4 ms: ${sp.length}   over 16 ms: ${fr.filter(f => f > 16).length} of ${fr.length}`);
  console.log('module      avg    worst  at s   frames>4ms'); for (const n of [...names].sort((a, b) => max[b] - max[a])) console.log(n.padEnd(10), (sum[n] / N).toFixed(3).padStart(6), max[n].toFixed(1).padStart(7), (at[n] / 30).toFixed(1).padStart(7), String(o4[n] || 0).padStart(6)); for (const s of sp.slice(0, 40)) console.log('OVER 4', s.join(' | ')); process.exit(0);
}
let seed = 20261226; Math.random = () => (seed = seed * 16807 % 2147483647) / 2147483647; const TIMES = [];
const J = '../offseason/js/', min = +process.argv[2] || 6, real = performance.now.bind(performance), bad = [];
const THREE = await import('three'); globalThis.window ??= globalThis; globalThis.addEventListener ??= () => {}; const disk = {}; globalThis.localStorage ??= { getItem: k => disk[k] ?? null, setItem(k, v) { disk[k] = v; }, removeItem(k) { delete disk[k]; } }; globalThis.matchMedia ??= () => ({ matches: false });
const cpu = real; Date.now = () => 1798270000000;
const imp = async n => { try { return await import(J + n + '.js'); } catch (e) { bad.push(n + ': ' + e.message.slice(0, 90)); return {}; } };
const S = await imp('state'), { G, W } = S; G.scene = new THREE.Scene(); G.camera = new THREE.PerspectiveCamera(58, 1.6, .1, 1600); G.quality = 1; G.renderer = { shadowMap: {}, info: { render: { triangles: 1, calls: 1 } } };
const ORDER = ['nav', 'actions', 'world', 'sky', 'landmarks', 'held', 'models', 'fx', 'combat', 'base', 'player', 'camera', 'enemies', 'people', 'bots', 'bosses', 'guns', 'event', 'survive', 'interact', 'cull'];
const PLAY0 = ['player', 'enemies', 'people', 'bots', 'bosses', 'guns', 'combat', 'base', 'survive', 'event', 'interact', 'world', 'sky', 'landmarks', 'held', 'models', 'fx', 'camera'];
let PLAY = PLAY0; const M = {}; const boot0 = cpu(); for (const n of ORDER) M[n] = await imp(n); const map = await imp('map'); Object.assign(S.POI, map.POI || {}); const L = await imp('links'); await L.ready;
const init = {}; for (const n of ORDER) { const t = cpu(); try { await M[n].init?.(); } catch (e) { bad.push(n + '.init: ' + e.message.slice(0, 90)); } init[n] = cpu() - t; }
const p = G.player; Object.assign(p, { plot: S.MY_PLOT ?? 14, x: 0, z: 140 }); G.mode = 'play'; try { await M.bots.populate?.(null); } catch (e) { bad.push('populate: ' + e.message); }
let clock = 1798270000000, perf = 0; Date.now = () => clock; performance.now = () => perf; const dt = 1 / 30, N = Math.round(min * 60 / dt);
PLAY = PLAY0.filter(n => M[n].update); const tour = [[0, 140], [-84, 100], [40, 102], [55, -90], [-105, 40], [120, 80], [2, -84], [55, -118]]; // a new place every 45 s
for (let i = 0; i < N; i++) {
  if (i % 1350 === 0) { const t = tour[(i / 1350) % tour.length]; p.x = t[0]; p.z = t[1]; } p.hp = 100; p.food = 90; p.cold = 90; p.dead = false; p.invuln = true; G.mode = 'play'; p.yaw += dt * .3;
  G.t += dt; clock += dt * 1000; perf += dt * 1000; W.t = clock; G.day = S.dayAt(clock); G.night = 0; G.hitstop = 0;
  for (const n of PLAY) { const t = cpu(); try { M[n].update(dt); } catch (e) { const s = n + '.update: ' + e.message.slice(0, 90); if (!bad.includes(s)) bad.push(s); } const c = cpu() - t; TIMES.push(+c.toFixed(3)); }
}
console.log(`${min} min, ${N} frames, ${G.enemies.length} actors at the end, ${G.bots?.length} bots, ${Object.keys(W.pieces).length} pieces`);
console.log('init ms:', Object.entries(init).filter(e => e[1] > 20).sort((a, b) => b[1] - a[1]).map(([n, t]) => n + ' ' + t.toFixed(0)).join(', ')); if (bad.length) console.log('PROBLEMS\n' + bad.join('\n'));
{ const t = cpu(); const s = JSON.stringify(W); console.log('save: stringify', (cpu() - t).toFixed(1), 'ms,', (s.length / 1024).toFixed(0), 'KB'); }
fs.writeFileSync(kid, JSON.stringify({ names: PLAY, t: TIMES, end: G.enemies.map(e => Math.round(e.x * 100)).join() })); setTimeout(() => process.exit(0), 50);

// Breaking in slow motion (Cleo). node tools/cleo-slow.mjs <out> <floor> <x> <z> <tx> <tz> [step s=.05] [frames=24] [type to run at, nearest to tx,tz]
// He starts at x,z and charges at tx,tz through the game camera; the strip begins 2 frames before the first smash. SIDE=1: a fixed camera from the side.
import { openGame } from './lib.mjs';
const [out, floor, x, z, tx, tz, st = .05, N = 24, type = ''] = process.argv.slice(2), W = 420, H = 260;
const NEW='/tmp/claude-0/s/813070407506/scratchpad/new/game/src/', stub={}; if (process.env.COPY) for (const f of process.env.COPY.split(',')) stub[f]=(await import('fs')).readFileSync(NEW+f,'utf8');
const g = await openGame({ stub, level: 'store', floor: +floor, q: process.env.Q || 'high', w: W, h: H });
const r = await g.eval(async ([f, x, z, tx, tz, st, N, type, SIDE, W, H, MAXT, HOLD]) => {
  const V = (...a) => new G.THREE.Vector3(...a), y = f * 11 + .02; for (const e of [...G.foes.list]) if (!e.dead) e.smash(V(0, 0, 1)); G.test.run(1.5);
  if (type) { let b = 1e9; let q = null; for (const i of G.stock.items) if (i.alive && i.type === type && Math.abs(i.pos.y - y) < 2) { const d = Math.hypot(i.pos.x - tx, i.pos.z - tz); if (d < b) { b = d; q = i; } } tx = q.pos.x; tz = q.pos.z; }
  G.player.teleport(V(x, y, z), Math.atan2(tx - x, tz - z)); G.cam.snap?.(); G.test.run(.1); let hits = [], big = 0; const T0 = G.time.t; G.events.on('smash', e => { hits.push((G.time.t - T0).toFixed(2) + ' ' + e.type + ' ' + e.src); }); G.events.on('topple', e => hits.push((G.time.t - T0).toFixed(2) + ' topple ' + e.type));
  const steer = () => { const dx = tx - G.player.pos.x, dz = tz - G.player.pos.z, d = Math.hypot(dx, dz) || 1; if (d < 1.2) steer.past = 1; const F = G.player.facing; return steer.past ? { world: { x: HOLD ? F.x : 0, z: HOLD ? F.z : 0 }, charge: HOLD } : { world: { x: dx / d, z: dz / d }, charge: true }; };
  let t = 0; while (!hits.length && t < 5) { G.test.run(1 / 60, steer); t += 1 / 60; }
  const cv = document.createElement('canvas'), n = 6; cv.width = W * n; cv.height = H * Math.ceil(N / n); const c = cv.getContext('2d'); if (SIDE) { const p = G.player.pos.clone(), F = G.player.facing.clone(), s = V(F.z, 0, -F.x); const f0 = G.cam.frame; G.cam.frame = (...a) => { f0.call(G.cam, ...a); G.camera.position.copy(p).addScaledVector(s, 10).addScaledVector(F, 3).add(V(0, 3.4, 0)); G.camera.lookAt(p.clone().addScaledVector(F, 4).add(V(0, 1.2, 0))); G.camera.updateMatrixWorld(); }; }
  const real0 = G.time.real; for (let i = 0; i < N; i++) { G.test.draw(); c.drawImage(G.canvas, i % n * W, (i / n | 0) * H, W, H); c.font = '14px monospace'; c.fillStyle = '#fff'; c.strokeStyle = '#000'; c.lineWidth = 3; const s = `${(G.time.real - real0).toFixed(2)} ${G.player.state} ${G.player.speed.toFixed(0)}`; c.strokeText(s, i % n * W + 6, (i / n | 0) * H + H - 8); c.fillText(s, i % n * W + 6, (i / n | 0) * H + H - 8); for (let k = 0; k < Math.round(st * 60); k++) G.test.run(1 / 60, steer); }
  return { img: cv.toDataURL('image/jpeg', .85), hits: hits.length, log: hits.slice(0, 60) };
}, [+floor, +x, +z, +tx, +tz, +st, +N, type, !!process.env.SIDE, W, H, 0, !!process.env.HOLD]);
(await import('fs')).writeFileSync(`team/shots/${out}.jpg`, Buffer.from(r.img.split(',')[1], 'base64')); console.log(r.hits, r.log.join(' | ')); await g.close();

// Finds a wheat field near the course and looks at the stalks. node tools/wheat.mjs <name> [q] [agl] [sun]   env W H CAM="right,up,back" KIND  (Vera)
import { openGame } from './lib.mjs';
const [name, q = 'low', agl = '1.2', sun = '.05'] = process.argv.slice(2), g = await openGame({ q, w: +(process.env.W || 960), h: +(process.env.H || 540), params: process.env.PARAMS || '' });
console.log(await g.eval(async ([agl, sun, cam, kind]) => {
  document.getElementById('ui').style.display = 'none'; const S = await import('./src/land/shape.js'), f = S.field; let best = null;
  for (let z = -400; z > -6000; z -= 15) for (let x = -350; x <= 350; x += 25) { const w = f(x, z); if (Math.round(w[0]) !== kind) continue; let run = 0; for (let k = 0; k < 160; k += 10) if (Math.round(f(x, z - k)[0]) === kind) run += 10; const h = G.land.height(x, z), h2 = G.land.height(x, z - 80), s = run - Math.abs(h - h2) * 2 + Math.min(40, w[3]); if (!best || s > best[0]) best = [s, x, z]; }
  const [, x, z] = best; G.game.setState('fly'); G.game.sun = sun; G.art.sun(sun); G.flight.teleport({ x, y: G.land.height(x, z) + agl, z }, 0); G.flight.speed = 42; G.cam.snap(); for (let i = 0; i < 40; i++) { G.test.run(1 / 60, { x: 0, y: 0 }); const F = G.flight; F.pos.y = G.land.height(F.pos.x, F.pos.z) + agl; } G.game.sun = sun; G.art.sun(sun);
  if (cam) { const [a, b, c] = cam.split(',').map(Number), T = G.THREE, F = G.flight, d = new T.Vector3(0, 0, -1).applyQuaternion(F.quat).setY(0).normalize(), r = new T.Vector3(-d.z, 0, d.x); G.camera.position.copy(F.pos).addScaledVector(r, a).addScaledVector(d, -c); G.camera.position.y = Math.max(F.pos.y + b, G.land.height(G.camera.position.x, G.camera.position.z) + .35); G.camera.fov = 55; G.camera.lookAt(F.pos); G.camera.updateProjectionMatrix(); }
  G.test.draw(); return JSON.stringify({ x, z, agl: +G.flight.agl.toFixed(2), closest: +(G.flight.closest || 0).toFixed(2), ...G.art.info, errors: G.errors.slice(0, 2).map(e => e.slice(0, 600)) });
}, [+agl, +sun, process.env.CAM || '', +(process.env.KIND || 1)]));
await g.shot(name); await g.close();

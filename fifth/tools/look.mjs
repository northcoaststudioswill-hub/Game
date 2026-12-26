// Pictures. node tools/look.mjs <name> [q] "z:agl:speed:sun[:x[:yaw]],..."   env W H PARAMS, CAM="right,up,back" metres from the glider (looks at it)   (Vera)
import { openGame } from './lib.mjs';
const [name, q = 'low', list = '-300:40:35:0.1'] = process.argv.slice(2), g = await openGame({ q, w: +(process.env.W || 960), h: +(process.env.H || 540), params: process.env.PARAMS || '' }); let i = 0;
await g.eval(() => { const u = document.getElementById('ui'); u.style.display = 'none'; });
for (const p of list.split(',')) {
  const [z, agl, speed, sun, x = 0, yaw = 0] = p.split(':').map(Number);
  await g.eval(([z, agl, speed, sun, x, yaw, cam]) => { G.game.setState('fly'); G.game.sun = sun; G.art.sun(sun); G.flight.teleport({ x, y: G.land.height(x, z) + agl, z }, yaw); G.flight.speed = speed; G.cam.snap(); G.test.run(.4, { x: 0, y: 0 }); G.game.sun = sun; G.art.sun(sun);
    if (cam) { const [a, b, c] = cam.split(',').map(Number), T = G.THREE, F = G.flight, f = new T.Vector3(0, 0, -1).applyQuaternion(F.quat).setY(0).normalize(), r = new T.Vector3(-f.z, 0, f.x); G.camera.position.copy(F.pos).addScaledVector(r, a).addScaledVector(f, -c); G.camera.position.y += b; G.camera.position.y = Math.max(G.camera.position.y, G.land.height(G.camera.position.x, G.camera.position.z) + .5); G.camera.lookAt(F.pos); G.camera.updateMatrixWorld(); } }, [z, agl, speed, sun, x, yaw, process.env.CAM || '']);
  await g.shot(name + '-' + i++); console.log(p, JSON.stringify(await g.eval(() => { const t = performance.now(), gl = G.renderer.getContext(), b = new Uint8Array(4); G.test.draw(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, b); return { ...G.art.info, ms: Math.round(performance.now() - t), programs: G.renderer.info.programs.length, agl: +G.flight.agl.toFixed(1), bad: G.renderer.info.programs.filter(p => p.diagnostics && !p.diagnostics.runnable).length, errors: G.errors.slice(0, 2).map(e => e.slice(0, 900)) }; })));
}
await g.close();

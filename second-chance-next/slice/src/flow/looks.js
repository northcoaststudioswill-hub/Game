/* FLOW: looking at a thing. The lens goes to it and stays for as long as the player does; one push of the stick and he straightens up. Nothing is printed. */
export function makeLooks(game) {
  const { cam, act, player, world, input, bus } = game; let on = null, t = 0;
  const L = {
    get on() { return on; },
    at(p, far = 1.15, fov = 34) { const b = player.body, dx = b.x - p.x, dz = b.z - p.z, d = Math.hypot(dx, dz) || 1, ux = d > 0.15 ? dx / d : -Math.sin(b.yaw), uz = d > 0.15 ? dz / d : -Math.cos(b.yaw), hy = p.y + 0.95, k = Math.max(0.45, Math.min(far, world.ray(p.x, p.y + 0.25, p.z, ux, 0, uz, far + 0.3) - 0.25)); on = p; t = 0; if (player.figure) player.figure.lookAt(p); cam.shot({ at: [p.x + ux * k, hy, p.z + uz * k], look: [p.x, p.y + 0.12, p.z], fov, to: { fov: fov - 4 }, over: 6 }, 0.45); bus.emit('flow.look', p); },
    away() { if (!on) return; on = null; if (player.figure) player.figure.lookAt(null); if (cam.id === 'fixed') cam.use('street', 0.5); bus.emit('flow.look', null); },
    fixed(dt) { if (!on) return; t += dt; if (t > 0.3 && (Math.abs(input.x) + Math.abs(input.y) > 0.3 || input.take('back') || ((!act.best || act.best === on.thing) && input.take('use')) || Math.hypot(player.body.x - on.x, player.body.z - on.z) > 3.4)) L.away(); },
    reset() { on = null; }
  };
  bus.on('mode', () => L.away());      // before anybody else takes the lens: it must be the street's when they give it back
  bus.on('act.use', id => { const q = act.things().find(z => z.id === id); if (!q || !q.pos || q.run || (q.verb !== 'Look' && !q.look) || !game.mode.is('street')) return; L.at({ ...q.pos, thing: q }); });
  return L;
}

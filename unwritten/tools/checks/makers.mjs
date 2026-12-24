// What was left by the doors of Ahn-Meru and on the benches of the Clay Pits: each can be walked up to, and looked at from there; what stands there stops him; a door stone rings and swings, and hangs still again.
export default async ({ ev, assert }) => {
  const r = await ev(() => {
    window.requestAnimationFrame = () => 0; const g = __game, o = { far: [], none: [] }; g.enterSandbox(); g.sandboxDo('sb-time', 0.42);
    const all = g.interactions.items || g.interactions.list, c = g.controller.pos, go = (x, z) => { g.teleportTo(x, z, 0); g.simulate(1, {}); };
    for (const id of ['meru-pots', 'meru-stone3', 'meru-stone2', 'pits-lamp', 'pits-bowls', 'pits-pegs', 'pits-kerb', 'pits-last']) {
      const it = [...all.values()].find((q) => q.id === id); if (!it) { o.none.push(id); continue; }
      go(it.position.x, it.position.z); const d = c.distanceTo(it.position); if (d > it.radius - 0.1 || Math.hypot(c.x - it.position.x, c.z - it.position.z) > 0.6) o.far.push([id, +d.toFixed(2)]);
    }
    // into the standing clay: he comes up against it
    const L = g.pits.detail.lastLook, q = g.pits.detail.lastPos, d = Math.hypot(L.x - q.x, L.z - q.z); go(q.x, q.z);
    { const ux = (L.x - q.x) / d, uz = (L.z - q.z) / d, y = c.y; let most = 0; for (let i = 0; i < 90; i++) { g.controller.vel && g.controller.vel.set(ux * 3, 0, uz * 3); c.x += ux * 0.03; c.z += uz * 0.03; g.simulate(1 / 60, {}); most = Math.max(most, (c.x - q.x) * ux + (c.z - q.z) * uz); } o.stop = [+most.toFixed(2), +(c.y - y).toFixed(2)]; }
    const s = g.meru.detail.stones[0]; go(s.pos.x, s.pos.z); g.meru.detail._sound(s); let m = 0; for (let i = 0; i < 60; i++) { g.simulate(1 / 30, {}); m = Math.max(m, Math.abs(s.m.rotation.x)); } g.simulate(5, {}); o.swing = [+m.toFixed(3), s.m.rotation.x];
    return o;
  });
  assert(!r.none.length && !r.far.length, 'each can be reached: ' + JSON.stringify(r));
  assert(r.stop[0] < 1.3 && Math.abs(r.stop[1]) < 0.3, 'the standing clay stops him: ' + JSON.stringify(r));
  assert(r.swing[0] > 0.04 && Math.abs(r.swing[1]) < 1e-6, 'the door stone swings, and hangs still: ' + JSON.stringify(r));
};

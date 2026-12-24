// What the Makers left on the stair and in the round (src/descent/level/works.js): the setting-down stones stand in his way
// and leave room to pass, the words are there, the seats keep out of the round's floor; and two things about the land that
// were wrong once: no sky between the valley's edge and the face under it, and no pillar of the Way hung in the wall.

export const name = 'works';
export default async ({ ev, assert }) => {
  await ev(() => { window.requestAnimationFrame = () => 0; const g = window.g = window.__game; g.enterSandbox(); g.sandboxDo('sb-time', 0.42); g.simulate(1, {}); });
  const r = await ev(() => {
    const o = {}, L = g.descent.level, C = g.world.collision, S = L.steps.stones, R = L.round.seats, A = { x: 240, z: -19 };
    o.stones = S.length; o.near = Math.min(...R.map((s) => Math.hypot(s.x - A.x, s.z - A.z)));
    // down the stair past every one of them, on its own side: he is held off it and gets by
    const go = (x, z, n) => { for (let i = 0; i < n; i++) { const c = g.controller.pos; g.cam.yaw = Math.atan2(x - c.x, z - c.z); g.simulate(1 / 60, { moveY: 1 }); if (Math.hypot(x - c.x, z - c.z) < 0.25) return true; } return false; };
    o.held = S.map((s) => { g.teleportTo(s.x - 1.8, s.z, Math.PI / 2); g.simulate(0.4, {}); go(s.x + 3, s.z, 90); return +(g.controller.pos.x - s.x).toFixed(2); });
    o.past = S.map((s) => { g.teleportTo(s.x - 1.8, s.z, Math.PI / 2); g.simulate(0.4, {}); return go(s.x - 0.8, 4.6, 120) && go(s.x + 1.6, 4.6 + (s.s) * 1.2, 160); });
    o.solid = S.map((s) => +(C.groundHeight(s.x, s.z, s.y + 0.3) - s.y).toFixed(2));
    // the face under the valley's edge goes up behind it
    let face = null, east = null; g.scene.traverse((m) => { if (m.name === 'level-escarpment') face = m; if (m.name === 'terrain-east') east = m; });
    const top = {}, P = face.geometry.attributes.position; for (let i = 0; i < P.count; i++) { const z = Math.round(P.getZ(i) / 6); if (Math.abs(z) < 7) top[z] = Math.max(top[z] ?? -99, P.getY(i)); }
    const low = {}, Q = east.geometry.attributes.position; for (let i = 0; i < Q.count; i++) if (Q.getX(i) > 132) { const z = Math.round(Q.getZ(i) / 6); if (Math.abs(z) < 7) low[z] = Math.max(low[z] ?? -99, Q.getY(i)); }
    o.gap = Math.min(...Object.keys(low).map((k) => top[k] - low[k]));
    // the Way's pillars: the floor under each is level
    o.lean = [[68.5, 6.6], [80, -10.7], [95, 8.9], [108, -6.9], [115, 9.5]].map(([x, z]) => { let a = 1e9, b = -1e9; for (let i = 0; i < 8; i++) { const h = C.terrain(x + Math.cos(i * 0.785) * 0.7, z + Math.sin(i * 0.785) * 0.7); a = Math.min(a, h); b = Math.max(b, h); } return +(b - a).toFixed(2); });
    o.items = ['descent-setdown', 'descent-setdown-2', 'descent-waiting'].map((id) => g.interactions.items ? g.interactions.items.some((q) => q.id === id) : null);
    return o;
  });
  assert(r.stones === 4 && r.solid.every((d) => Math.abs(d) < 0.05), 'the setting-down stones: ' + JSON.stringify(r));
  assert(r.past.every((x) => x), 'and he gets by them: ' + JSON.stringify(r));
  assert(r.near > 11, 'the seats are off the floor of the round: ' + r.near);
  assert(r.gap > 2, 'no sky under the edge of the valley: ' + r.gap);
  assert(r.lean.every((d) => d < 1.2), 'the pillars stand on the floor: ' + JSON.stringify(r.lean));
  assert(r.items.every((x) => x), 'the words are there: ' + JSON.stringify(r.items));
  // up on a stone of the ring is no place to be safe: the Striker brings its head down there too, on the stone
  const k = await ev(() => { const S = g.descent.life.striker, s = S.stones[4], c = g.controller, o = { wind: 0, hurt: 0, on: 0 }, was = S.link.hurt; S.link.hurt = (...a) => { o.hurt++; o.head = +(S.H.y - s.top).toFixed(2); return null; };
    g.teleportTo(s.x, s.z, 0); for (let i = 0; i < 60 * 14 && !o.hurt; i++) { c.teleport(s.x, s.top, s.z); g.player.health.current = g.player.health.max; if (!S.awake) S.wake(); g.simulate(1 / 60, {}); if (S.state === 'wind') o.wind++; if (c.pos.y > s.top - 0.1) o.on++; } S.link.hurt = was; return o; });
  assert(k.on > 10 && k.wind > 0 && k.hurt > 0 && k.head > 0 && k.head < 0.6, 'the Striker reaches him up on a stone: ' + JSON.stringify(k));
  return { ...r, k };
};

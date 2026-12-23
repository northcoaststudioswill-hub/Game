// The first three levels' ground (src/world/underfoot.js) and the camera in tight places (src/camera/thirdPersonCamera.js):
// loose things lie on the ground, near him and nowhere far; and walking through columns, jars, a lane and down a flight the
// view neither leaps about nor is driven up against his back.
export const name = 'underfoot';
export default async ({ ev, assert }) => {
  const r = await ev(() => {
    window.requestAnimationFrame = () => 0; const g = __game, c = g.controller, W = g.world.collision, out = { lie: {}, walk: {} }; g.enterSandbox(); g.player.setFlag('pitsStair', 1);
    for (const [k, U, x, z] of [['descent', g.descent.level.under, 213, 9], ['meru', g.meru.level.under, 268, 50], ['pits', g.pits.level.under, 395, 20]]) {
      g.teleportTo(x, z, 0); g.simulate(1.2, {}); let n = 0, off = 0, far = 0, shown = 0; const kinds = new Set();
      for (const q of U.cells) { const A = q.m.instanceMatrix.array; kinds.add(q.m.name.split('-')[1]); if (q.m.visible) { shown++; if (Math.hypot(q.x - x, q.z - z) > q.far + 0.5) far++; } for (let i = 0; i < q.m.count; i++) { n++; if (Math.abs(A[i * 16 + 13] - W.terrain(A[i * 16 + 12], A[i * 16 + 14])) > 0.12) off++; } }
      out.lie[k] = { n, off, far, shown, kinds: kinds.size };
    }
    const P = { house: [[634, 5], [645, 5], [652, 12], [662, 2], [650, -8]], rows: [[601, 71], [592, 90], [580, 100], [575, 115]], steps: [[364.9, 37.5], [366.5, 44], [372, 50]] };
    for (const k in P) {
      const L = P[k]; g.teleportTo(L[0][0], L[0][1], Math.atan2(L[1][0] - L[0][0], L[1][1] - L[0][1])); g.simulate(2, {}); let n = 0, tight = 0, pops = 0, under = 0, lp = null;
      for (let j = 1; j < L.length; j++) for (let t = 0; t < 200; t++) {
        const dx = L[j][0] - c.pos.x, dz = L[j][1] - c.pos.z; if (Math.hypot(dx, dz) < 1.2) break; const a = Math.atan2(dx, dz) - g.cam.yaw; g.player.health.current = g.player.health.max; g.simulate(1 / 30, { moveX: -Math.sin(a), moveY: Math.cos(a) });
        const C = g.camera.position, T = g.cam.target, d = C.distanceTo(T); n++; if (d < 1.2) tight++; if (lp !== null && Math.abs(d - lp) > 0.6) pops++; lp = d; if (C.y < W.terrain(C.x, C.z) + 0.1) under++;
      }
      out.walk[k] = { n, tight: +(tight / n).toFixed(3), pops, under };
    }
    // his back to a wall, the camera behind him: past his shoulder, and he is still in the picture
    g.teleportTo(822, 14, 0); g.simulate(2, {}); for (let i = 0; i < 90; i++) { g.cam.yaw = 0.2; g.simulate(1 / 30, {}); } out.wall = { side: +(g.cam.side || 0).toFixed(2), d: +g.cam.current.toFixed(2) };
    out.lines = g.character.meshes.ghost.visible; return out;
  });
  const m = JSON.stringify(r);
  for (const k in r.lie) { const L = r.lie[k]; assert(L.n > 150 && L.shown > 0 && L.kinds >= 5, `${k}: little lies there: ${m}`); assert(L.off === 0, `${k}: something hangs over the ground or is under it: ${m}`); assert(L.far === 0, `${k}: drawn far from him: ${m}`); }
  for (const k in r.walk) { const w = r.walk[k]; assert(w.n > 60 && w.tight < 0.08 && w.pops <= 3 && w.under === 0, `the view on the ${k} walk: ${m}`); }
  assert(Math.abs(r.wall.side) > 0.2 || r.wall.d > 1.2, `against a wall: ${m}`); assert(r.lines, `his lines do not show through things: ${m}`);
};

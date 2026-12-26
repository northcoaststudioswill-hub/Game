// THE LENS (Moss; the two in one picture: Vera). It frames TWO: the child in the lower quarter, she in the upper one, the line right through. Low and near where one feels speed; high where one chooses the place to land; back only as far as both need.
// It turns after the way, never against the stick. G.lens.yaw = where forward is. A sum without three.js: shoot(S, aspect, m, real), so that it can be counted in node.
const cl = (v, a, b) => Math.min(b, Math.max(a, v)), D = Math.PI / 180, wrap = a => a - 6.28319 * Math.round(a / 6.28319), el = (dy, d) => Math.atan2(dy, Math.max(.5, d));
export const N = { low: 4, near: 9, tip: 80, edgeUp: 10, edgeDown: 9, high: 8, heldUp: 7.3, far: 20, quick: 8, turn: 7, wide: 60, air: 8, clear: 12 };   // searched, not guessed: tools/both.mjs counts it (Vera)
export const fresh = () => ({ yaw: Math.PI, dist: 8, up: 3.4, fov: 58, pitch: -.12, lift: 0, y: null, both: 0, x: 0, z: 0, tip: 0 });
export function shoot(S, aspect, m, real) {
  const B = S.body, p = B.p, v = B.v, h = S.land.height, H = S.her, sp = Math.hypot(v.x, v.z), e = k => 1 - Math.exp(-k * real), tall = aspect < 1, fast = Math.min(1, sp / 34); if (sp > 1.5) m.yaw += wrap(Math.atan2(v.x, v.z) - m.yaw) * e(1.2 + Math.min(1.6, sp * .06));
  const s = Math.sin(m.yaw), c = Math.cos(m.yaw), air = B.ground ? 0 : cl((p.y - h(p.x, p.z)) / 6, 0, 1), held = H?.planted && S.hold; m.lift += (air - m.lift) * e(air > m.lift ? 2.2 : 1.1); m.both += ((held ? 1 : 0) - m.both) * e(held ? 6 : 1.6);
  const fov = N.wide + (tall ? 8 : 0) + fast * (tall ? 8 : 14), up = N.low + fast * 1.4 + m.lift * N.high * (1 - m.both) + m.both * N.heldUp; let back = N.near + fast * 3 + m.lift * N.air; m.fov += (fov - m.fov) * e(3);
  // as far back as both need, if the line holds
  const V2 = m.fov * D, room = V2 - (N.edgeUp + N.edgeDown) * D; let f = 0, y = 0; if (H) { f = (H.p.x - p.x) * s + (H.p.z - p.z) * c; y = H.p.y - p.y; if (held) while (back < N.far && el(y - up, back + f) + el(up - .4, back) > room) back += .5; if (held) while (back < 25 && Math.hypot(back + f, y - up) < N.clear) back += .5; /* and she is never right before the lens */ }
  m.dist += (back - m.dist) * e(back > m.dist ? N.quick : 1.4); m.up += (up - m.up) * e(3); const X = p.x - s * m.dist, Z = p.z - c * m.dist, gx = h(X, Z); let Y = Math.max(p.y + m.up, gx + 1.3);
  for (const k of [.3, .55, .8]) { const g = h(X + (p.x - X) * k, Z + (p.z - Z) * k) + .5, need = (g - k * (p.y + .9)) / (1 - k); if (need > Y) Y = Math.min(need, p.y + 12); }          // never ground between us and the child
  m.y = m.y === null ? Y : m.y + (Y - m.y) * e(7); m.y = Math.max(m.y, gx + 1);
  // where it looks: down the way; and up, as much as she needs, never so far that the child falls out below
  const ahead = 16 + sp * 1.3, gy = h(p.x + s * ahead, p.z + c * ahead), way = el(p.y + .6 + (gy - p.y) * .8 - m.y, ahead + m.dist), her = H ? el(y + p.y + .8 - m.y, m.dist + f) - V2 / 2 + N.edgeUp * D : way, kid = el(p.y + .3 - m.y, m.dist) + V2 / 2 - N.edgeDown * D;
  const want = Math.min(Math.max(way, Math.min(her, 32 * D)), kid), was = m.pitch, st = (want - m.pitch) * e(N.turn); m.pitch += cl(st, -N.tip * D * real, N.tip * D * real); if (m.pitch > kid) m.pitch = kid; m.tip = (m.pitch - was) / Math.max(real, 1e-4) / D; m.x = X; m.z = Z; return m;
}
export default G => { let m = fresh(), first = true; const c = G.camera; c.rotation.order = 'YXZ'; G.events.on('again', () => { first = true; });
  return { get yaw() { return m.yaw; }, set yaw(v) { m.yaw = v; first = true; }, get m() { return m; }, frame(dt, real) { if (first) { const y = m.yaw; m = fresh(); m.yaw = y; for (let i = 0; i < 60; i++) shoot(G.S, c.aspect, m, 1 / 20); first = false; } shoot(G.S, c.aspect, m, real); c.position.set(m.x, m.y, m.z); c.rotation.set(m.pitch, m.yaw + Math.PI, 0, 'YXZ'); if (Math.abs(c.fov - m.fov) > .05) { c.fov = m.fov; c.updateProjectionMatrix(); } c.updateMatrixWorld(); } }; };

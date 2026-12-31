// EVERYTHING HANGS ON ONE ROPE (Kit). One rope runs over the wheels of a beam; in every loop of it hangs a thing on a running wheel: a pan, a gong, a door. Together the loops are always as long as the rope:
// what is heavier sinks, everything else in this rope rises. Nothing else is decided here.
//   WEIGHTS: Tolly without his bell 1 · his bell 3 · both 4 · a creature that stands in the pan 1. What a thing weighs of itself: item.w (may change) · something loose he has pulled over himself: its own weight (Esme)
//   rope(K, G, { color, top, items: [{ kind: 'pan' | 'gong' | 'door', at: [x, z], home, lo, hi, w = 0, r = 2.5, yoke = 4.2 }] })      k, pull = how fast and how gently this rope runs; ride = how much faster as soon as he sits in it without his bell: it waits for him, and then it goes. home, lo, hi = height of the thing; the sum of all heights stays what it is at home
//   A blow from above (a drop onto it, or he flies to his bell in it) knocks a thing down, and the others leap up.
//   No difference left: everything goes home, quietly.                       events 'rope:kick' { pos, v }   'rope:stop' { pos, v, high }
import * as THREE from 'three';
export const W = { him: 1, bell: 3, foe: 1 }, T = { k: 4.5, max: 9, pull: 3.6, home: 6, kick: 9, far: 7, linger: .16 };
const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), UP = new THREE.Vector3(0, 1, 0), v3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

// how fast everything wants to go. Heavier than the mean sinks; who lies at its stop and wants further takes no part
export function wanted(items, c = T) {
  const w = items.map(i => i.load), u = items.map(() => 0); if (Math.max(...w) - Math.min(...w) < .01) { let m = 0; for (const [i, q] of items.entries()) m = Math.max(m, Math.abs(u[i] = (q.home - q.y) * 3)); if (m > T.home) for (const i in u) u[i] *= T.home / m; return u; }
  let free = items.map((_, i) => i); for (let n = 0; n < items.length; n++) {
    if (free.length < 2) return items.map(() => 0); const mean = free.reduce((s, i) => s + w[i], 0) / free.length; u.fill(0); for (const i of free) u[i] = -(w[i] - mean) * c.k;
    const stay = free.filter(i => u[i] < 0 && items[i].y <= items[i].lo + .001 || u[i] > 0 && items[i].y >= items[i].hi - .001); if (!stay.length) break; free = free.filter(i => !stay.includes(i)); if (free.length < 2) return items.map(() => 0);
  }
  const m = Math.max(...u.map(Math.abs)); if (m > c.max) for (const i in u) u[i] *= c.max / m; return u;
}
export function move(items, dt, c = T) {
  const u = wanted(items, c); let m = 0; for (const [i, q] of items.entries()) m = Math.max(m, Math.abs(u[i] - q.v)); const s = m > c.pull * dt ? c.pull * dt / m : 1; for (const [i, q] of items.entries()) q.v += (u[i] - q.v) * s;
  let k = 1; for (const q of items) { const y = q.y + q.v * dt, a = y > q.hi ? (q.hi - q.y) / (q.v * dt) : y < q.lo ? (q.lo - q.y) / (q.v * dt) : 1; k = Math.min(k, clamp(a, 0, 1)); }   // the first that strikes stops them all for this slice
  const hit = k < 1 ? items.reduce((a, q) => Math.max(a, Math.abs(q.v)), 0) : 0; for (const q of items) { q.y += q.v * dt * k; if (k < 1) q.v = 0; } return hit;
}
export function kick(items, i, v) { items[i].v -= v; for (const [j, q] of items.entries()) if (j !== i) q.v += v / (items.length - 1); }

export function rope(K, G, { color = 0xff7a5c, top, items: defs, ...own }) {
  const c = { ...T, ...own };
  const items = defs.map(d => ({ w: 0, r: 2.5, yoke: d.kind === 'gong' ? 2.4 : d.kind === 'door' ? 5.4 : 4.4, ...d, y: d.home, v: 0, load: d.w || 0, last: 9, foes: 0 })), mat = new THREE.MeshBasicMaterial({ color }), dark = new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(.45) }), M = n => G.art.material(n), root = new THREE.Group(); K.root.add(root);
  const mesh = (g, m, x = 0, y = 0, z = 0, p = root) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); p.add(o); return o; }, wheel = (r, p, x, y, z, ry) => { const o = new THREE.Group(), s = new THREE.Group(); mesh(new THREE.TorusGeometry(r, .13, 8, 24), dark, 0, 0, 0, s); for (let i = 0; i < 3; i++) { const b = mesh(new THREE.BoxGeometry(r * 2, .12, .1), dark, 0, 0, 0, s); b.rotation.z = i * Math.PI / 3; } o.add(s); o.position.set(x, y, z); o.rotation.y = ry; p.add(o); return s; };
  const dir = i => { const a = items[Math.max(0, i - 1)].at, b = items[Math.min(items.length - 1, i + 1)].at, l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; }, H = .55;   // half the width of a loop
  // ---- the things
  for (const [i, q] of items.entries()) {
    const [x, z] = q.at, [dx, dz] = dir(i), ry = Math.atan2(-dz, dx); q.dx = dx; q.dz = dz; q.body = null;
    if (q.kind === 'pan') { const g = new THREE.CylinderGeometry(q.r, q.r * .86, .5, 32).translate(0, -.25, 0); K.mover([[g, 'wood']], (t, o) => o.position.set(x, q.y, z)); q.mover = K.movers.at(-1); q.body = q.mover.object; for (const c of q.mover.colliders) c.userData.oneWay = true;
      mesh(new THREE.TorusGeometry(q.r, .13, 8, 40).rotateX(Math.PI / 2), mat, 0, 0, 0, q.body); for (let j = 0; j < 4; j++) { const a = j * Math.PI / 2 + Math.PI / 4 + ry, p = v3(Math.sin(a) * q.r, 0, Math.cos(a) * q.r), e = v3(0, q.yoke, 0), o = mesh(new THREE.CylinderGeometry(.045, .045, p.distanceTo(e), 5), dark, 0, 0, 0, q.body); o.position.copy(p).add(e).multiplyScalar(.5); o.quaternion.setFromUnitVectors(UP, e.sub(p).normalize()); } }
    else if (q.kind === 'door') { const [w, h, d] = q.size; K.mover([[new THREE.BoxGeometry(w, h, d).translate(0, h / 2, 0), 'coral_a']], (t, o) => o.position.set(x, q.y, z)); q.mover = K.movers.at(-1); q.body = q.mover.object; q.yoke = h + .9; mesh(new THREE.BoxGeometry(w + .1, .3, d + .1), mat, 0, h, 0, q.body); mesh(new THREE.CylinderGeometry(.06, .06, .9, 5), dark, 0, h + .45, 0, q.body); }
    else { q.body = new THREE.Group(); q.body.position.set(x, q.y, z); root.add(q.body); mesh(new THREE.CylinderGeometry(.06, .06, q.yoke - 1.5, 5), dark, 0, (q.yoke + 1.5) / 2, 0, q.body); K.entity({ type: 'gong', id: q.id, pos: [x, q.y, z], yaw: q.yaw || 0, r: q.gr || .95, bounce: q.bounce ?? 1 }); }
    q.run = wheel(H, q.body, 0, q.yoke, 0, ry); q.fix = [-1, 1].map(s => wheel(.42, root, x + dx * (H + .42) * s, top, z + dz * (H + .42) * s, ry)); q.a = 0;
    q.str = [-1, 1].map(s => mesh(new THREE.CylinderGeometry(.075, .075, 1, 6), mat, x + dx * H * s, 0, z + dz * H * s));
    if (i) { const p = items[i - 1].at, A = v3(p[0], top + .42, p[1]), B = v3(x, top + .42, z), o = mesh(new THREE.CylinderGeometry(.075, .075, A.distanceTo(B) - 2 * H, 6), mat); o.position.copy(A).add(B).multiplyScalar(.5); o.quaternion.setFromUnitVectors(UP, B.sub(A).normalize()); }
  }
  // ---- knots in the rope: they run with it, so that one sees which way it goes
  const sum = items.reduce((s, q) => s + 2 * (top - q.y - q.yoke), 0) + items.slice(1).reduce((s, q, i) => s + Math.hypot(q.at[0] - items[i].at[0], q.at[1] - items[i].at[1]) - 2 * H, 0), N = Math.floor(sum / 1.6), knots = new THREE.InstancedMesh(new THREE.SphereGeometry(.17, 8, 6), dark, N), m4 = new THREE.Matrix4(), p = v3(); knots.frustumCulled = false; root.add(knots);
  function where(s) { for (const [i, q] of items.entries()) { const l = top - q.y - q.yoke, [x, z] = q.at; if (s < l) return p.set(x - q.dx * H, top - s, z - q.dz * H); s -= l; if (s < l) return p.set(x + q.dx * H, q.y + q.yoke + s, z + q.dz * H); s -= l; const n = items[i + 1]; if (n) { const g = Math.hypot(n.at[0] - x, n.at[1] - z) - 2 * H; if (s < g) { const k = (s + H) / (g + 2 * H); return p.set(x + (n.at[0] - x) * k, top + .42, z + (n.at[1] - z) * k); } s -= g; } } return p.set(0, -999, 0); }
  function draw() { let off = 0; for (const q of items) { const h = top - q.y - q.yoke; for (const s of q.str) { s.scale.y = Math.max(.01, h); s.position.y = top - h / 2; } off += (q.home - q.y) * 2; q.run.rotation.z = -(q.home - q.y) / H; q.fix[0].rotation.z = -(off - (q.home - q.y) * 2) / .42; q.fix[1].rotation.z = -off / .42; } for (let i = 0; i < N; i++) knots.setMatrixAt(i, m4.setPosition(where(.8 + i * 1.6))); knots.instanceMatrix.needsUpdate = true; }
  // ---- what lies in it
  const on = (q, a, up = 1.5) => Math.hypot(a.x - q.at[0], a.z - q.at[1]) < q.r + .3 && a.y > q.y - .6 && a.y < q.y + up;
  function weigh(dt) { const P = G.player, B = G.move; for (const q of items) { q.load = q.w; if (q.kind !== 'pan') continue; q.last = P.groundMover === q.mover ? 0 : q.last + dt; q.him = q.last < T.linger; if (q.him) { q.load += W.him + (B?.off ? 0 : W.bell); for (const l of B?.list || []) if (l.weight && (l.state === 'wait' || l.state === 'tow')) q.load += l.weight; }   /* what he has pulled over himself hangs on him: he gets heavier; thrown away, he shoots up (Esme) */ q.bell = B?.mover === q.mover; if (q.bell) q.load += W.bell; q.foes = 0; for (const e of G.combat?.enemies || []) if (!e.dead && on(q, e.object?.position || e.target.pos)) q.foes++; q.load += q.foes * W.foe; } }
  const hit = (i, v) => { kick(items, i, v); G.events.emit('rope:kick', { pos: v3(items[i].at[0], items[i].y, items[i].at[1]), v }); };
  K.ears.push(['ring', e => { if (e.kind !== 'slam' || e.target || !e.mover) return; const i = items.findIndex(q => q.mover === e.mover && q.kind === 'pan'); if (i >= 0) hit(i, T.kick * (e.power || 1)); }], ['bell:on', e => { if (e.came) return; const i = items.findIndex(q => q.kind === 'pan' && on(q, e.pos)); if (i >= 0) hit(i, T.kick + T.far * (e.far || 0)); }]);
  let gongs = null; K.updaters.push((t, dt) => {
    if (!dt) return; weigh(dt); const lift = c.ride && items.some(q => q.him && G.move?.off && !q.bell), v = move(items, dt, lift ? { ...c, k: c.k * c.ride, pull: 10 } : c); if (v > 2.5) for (const q of items) if (q.y >= q.hi - .01 || q.y <= q.lo + .01) G.events.emit('rope:stop', { pos: v3(q.at[0], q.y, q.at[1]), v, high: q.y >= q.hi - .01 });
    gongs ??= items.filter(q => q.kind === 'gong').map(q => [q, [...G.entities].find(e => e.target?.id === q.id)]); for (const [q, e] of gongs) { q.body.position.y = q.y; if (e) { e.object.position.y = q.y; e.target.pos.y = q.y; e.target.pos.x = q.at[0]; e.target.pos.z = q.at[1]; } } for (const q of items) if (q.mover) { q.body.position.y = q.y; q.body.updateMatrixWorld(true); }
    draw();
  }); draw(); return { items, hit, get level() { return items.map(q => +q.y.toFixed(2)); } };
}

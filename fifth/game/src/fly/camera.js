// The camera flies a little behind the pilot's wish: low and wide when you are near, back and calm when you are high. Never under the ground. Owned by Juno.
import * as THREE from 'three';
const V = () => new THREE.Vector3(), clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), sm = t => { t = clamp(t); return t * t * (3 - 2 * t); }, lerp = (a, b, t) => a + (b - a) * t;
export default function create(G) {
  const pos = V(), look = V(), t = V(), h = V(), v = V(), l2 = V(), fp = V(); let yaw = 0, pit = 0, rl = 0, fov = 62, near = 0, tight = 0, lean = 0, trauma = 0, foc = null, fw = 0, orbit = 0, land = 0, kick = 0;
  const cam = {
    override: null, get near() { return near; }, snap() { const F = G.flight; yaw = F.yaw; pit = F.path; rl = 0; near = tight = 0; trauma = fw = land = kick = 0; foc = null; place(1, 0); }, shake(a = .3) { trauma = Math.min(1, Math.max(trauma, a)); }, kick(f = 6) { kick = Math.max(kick, f); },
    // look at something (a landing scene, a lighthouse): {pos, dist, height, yaw, time}
    focus(o) { foc = { d: 16, height: 5, yaw, left: 3, ...o, left: o.time || 3 }; }, release() { foc = null; },
    frame(dt, real) { if (G.game.state === 'paused') return; const c = G.camera; if (cam.override) { const o = cam.override; c.position.copy(o.pos); c.up.set(0, 1, 0); c.lookAt(o.look); if (o.fov && Math.abs(c.fov - o.fov) > .01) { c.fov = o.fov; c.updateProjectionMatrix(); } c.updateMatrixWorld(); return; } place(0, real); },
  };
  const wrap = a => a - Math.PI * 2 * Math.round(a / (Math.PI * 2));
  function place(hard, real) {
    const F = G.flight, c = G.camera, e = k => hard ? 1 : 1 - Math.exp(-k * real), st = G.game?.state, down = F.stateName === 'roll' || F.stateName === 'rest' || st === 'landed'; near += (sm((7 - F.closest) / 6.2) - near) * e(F.closest < 3 ? 3.2 : 2.2); tight += (sm((1.4 - F.closest) / 1.3) - tight) * e(3); land += ((down ? 1 : 0) - land) * e(1.2);
    if (st === 'title') orbit += real * .05; yaw = wrap(yaw + wrap(F.yaw + (st === 'title' ? Math.sin(orbit) * .5 : 0) - yaw) * e(5.2)); pit += (F.path - pit) * e(4); rl += (-F.bank * .42 - rl) * e(4.5);
    const s = clamp((F.speed - 25) / 55), dist0 = lerp(lerp(15.5, 11.6, near) - tight * 1.6, 13, land) + s * 3 - F.folded * 1.2, fit = 5.7 / (.9 * Math.tan(c.fov * .00872665) * c.aspect), dist = Math.max(dist0, fit * (1 - .25 * F.folded) - land * 1.5), up = lerp(lerp(3.7, 1.25, near) - tight * .35, 4.6, land), ya = yaw + land * .75, cp = Math.cos(pit * .8), sp = Math.sin(pit * .8);
    h.set(-Math.sin(ya) * cp, sp, -Math.cos(ya) * cp); t.copy(F.pos).addScaledVector(h, -dist); t.y += up; lean += ((near > .2 ? clamp(F.nearSide * 2, -1, 1) : 0) - lean) * e(1.6); t.x += Math.cos(ya) * lean * near * 1.5; t.z -= Math.sin(ya) * lean * near * 1.5; const lead = lerp(26 + s * 20, 5, land); l2.copy(F.pos).addScaledVector(v.set(-Math.sin(F.yaw) * Math.cos(F.path), Math.sin(F.path), -Math.cos(F.yaw) * Math.cos(F.path)), lead * (1 - land)); l2.y += lerp(1.4, 1.5, near); if (land > .01) l2.lerp(v.copy(F.pos).setY(F.pos.y + 1.2), land);
    // never under the ground, and never with a hill between the lens and the wings
    let g = G.land.height(t.x, t.z) + lerp(1.7, .85, near) - tight * .25; for (let i = 1; i < 4; i++) { const k = i / 4, gx = lerp(t.x, F.pos.x, k), gz = lerp(t.z, F.pos.z, k), y = G.land.height(gx, gz) + lerp(.7, .3, near); g = Math.max(g, (y - F.pos.y * k) / (1 - k)); } if (t.y < g) t.y = g;
    // the lens is fast across and along, but late up and down: that is the weight
    if (hard) { pos.copy(t); look.copy(l2); } else { pos.x = t.x; pos.z = t.z; pos.y += (t.y - pos.y) * e(11); look.x = l2.x; look.z = l2.z; look.y += (l2.y - look.y) * e(13); if (pos.y < g) pos.y = g; }
    if (foc) { foc.left -= real; if (foc.left <= 0) foc = null; } fw = clamp(fw + (foc ? 1 : -1) * real * .8); c.position.copy(pos); fp.copy(look); if (fw > 0 && foc) { const k = sm(fw); v.set(foc.pos.x + Math.sin(foc.yaw) * foc.d, foc.pos.y + foc.height, foc.pos.z + Math.cos(foc.yaw) * foc.d); v.y = Math.max(v.y, G.land.height(v.x, v.z) + 1.2); c.position.lerp(v, k); fp.lerp(foc.pos, k); }
    c.up.set(0, 1, 0); c.lookAt(fp); c.rotateZ(rl * (1 - land)); kick *= Math.exp(-4 * real); const sh = G.save?.data?.settings?.shake ?? 1; if (sh && !hard) { const n = G.time.real, a = trauma * trauma * .035 + near * s * .0028 + tight * s * .002 + F.folded * s * .003; c.rotateX(Math.sin(n * 41) * Math.cos(n * 17) * a * sh); c.rotateY(Math.sin(n * 37 + 2) * Math.cos(n * 13) * a * sh); trauma = Math.max(0, trauma - real * 2.2); }
    const want = lerp(56 + s * 22 + near * 6 + tight * 5 + F.folded * 4, 48, land) + (c.aspect < 1 ? 14 : 0); fov += (want - fov) * e(3.2); if (Math.abs(fov + kick - c.fov) > .02) { c.fov = Math.min(100, fov + kick); c.updateProjectionMatrix(); } c.updateMatrixWorld();
  }
  return cam;
}

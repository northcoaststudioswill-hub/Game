// THE LENS IN A TOWN (Juno). camera.js asks this only where the level has a plan with ground(x, z); everywhere else nothing of it runs.
//   In the street: low behind him, and the picture tilted up, so that sky, roofs and the tower have the upper half and he the lower third.
//   On the roofs: higher and further away, wide over everything. In between it slides, by his height above the street under him.
//   Houses let it through and open round him; but first it comes nearer, to 4.6 m, so that it seldom has to stand in one.
//   Up a street the paving takes the middle of the picture, so it looks up a little more; down a street it stays above the slope behind him.
import * as THREE from 'three';
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), soft = k => k * k * (3 - 2 * k);
export default function create(G) {
  const from = new THREE.Vector3(), dir = new THREE.Vector3(), only = m => !m.userData.camIgnore || m.userData.oneWay || m.userData.ghost; let near = 99;
  let low = 0, up = 0, rise = 0, tall = 0, tilt = 0, fresh = true; const out = { pitch: .16, dist: 9, tilt: 0, up: 0 };
  // THE HOLE: a rail of its own. Outside it looks at the hole, a little from the side, far enough round that his bell does not hide it; it follows him through the passage; in the den it stands under the ceiling over the entrance.
  // Rows: how far he is in (metres from the mouth of the hole, inwards), and where the lens stands: metres from the mouth, height, to the side
  const RAIL = [[-9, -9, 2.6, -3.6], [-5, -7.4, 2.5, -3.4], [-3, -6.4, 2.3, -3.2], [-1, -5.6, 2.1, -3.1], [1, -3.2, 1.4, -1.9], [2.2, -1.6, .85, -.55], [3.4, .3, .74, 0], [4.4, 1.6, .72, 0]], rail = { on: false, k: 0, pos: new THREE.Vector3(), look: new THREE.Vector3(), yaw: 0, near: false }, want = new THREE.Vector3(), see = new THREE.Vector3(); let still = 0;
  function hole(plan, p, real, idle) {
    const D = plan.DEN; rail.on = rail.near = false; if (!D) return rail; const H = D.hole, f = D.floor, deep = H.x - p.pos.x, side = p.pos.z - H.z, y = p.pos.y - f, bare = !!G.move?.small, inside = deep > -.3 && p.pos.x > D.x0 - .5 && p.pos.z > D.z0 - .5 && p.pos.z < D.z1 + .5 && y > -.6 && y < D.ceil - f;
    const d = Math.hypot(deep, side), before = !inside && deep < .3 && y > -1 && y < 2.6; still = p.speed < 1.5 && before && d < 5 ? still + real : 0;
    rail.on = inside || before && (bare ? d < 6.2 : still > .35 && d < 4.6) && idle > .8; const to = rail.on ? 1 : 0; if (rail.on && rail.k === 0) want.set(0, 0, 0);
    if (rail.on) {
      let i = 1; while (i < RAIL.length - 1 && deep > RAIL[i][0]) i++; const a = RAIL[i - 1], b = RAIL[i], q = clamp((deep - a[0]) / (b[0] - a[0]), 0, 1), m = n => a[n] + (b[n] - a[n]) * q; let lx = m(1), ly = m(2), lz = m(3);
      const e = Math.hypot(p.pos.x - D.x1, side), u = inside && p.pos.x < D.x1 ? soft(clamp((e - 1) / 1.1, 0, 1)) : 0; if (u) { lx += (H.x - D.x1 + .24 - lx) * u; ly += (D.ceil - f - .62 - ly) * u; lz += -clamp(side * 1.7, -2.9, 2.9) * u; }   /* close to the wall of the entrance, on the side where he is not */
      want.set(H.x - lx, f + ly, H.z + lz); see.set(p.pos.x, p.pos.y + .55, p.pos.z); if (!inside) { const w = clamp(1 - d / 7, 0, 1) * .45; see.x += (H.x - see.x) * w; see.z += (H.z - see.z) * w; }
      if (rail.k < .02) { rail.pos.copy(want); rail.look.copy(see); } else { rail.pos.lerp(want, 1 - Math.exp(-7 * real)); rail.look.lerp(see, 1 - Math.exp(-11 * real)); } rail.yaw = Math.atan2(rail.look.x - rail.pos.x, rail.look.z - rail.pos.z);
    }
    rail.k = clamp(rail.k + (to ? 1 : -1) * real * (to ? 1.8 : 1.3), 0, 1); return rail;
  }
  return {
    out, hole, reset() { fresh = true; rail.k = 0; still = 0; },
    // y = the calm height the lens follows, not the one he hops to
    step(plan, p, y, yaw, real) {
      const s = Math.sin(yaw), c = Math.cos(yaw), g = plan.ground(p.pos.x, p.pos.z), e = r => fresh ? 1 : 1 - Math.exp(-r * real);
      const h = y - g, under = h < -1.5;                                       // under: in the cistern
      up += (soft(clamp((h - 2.6) / 3.4, 0, 1)) - up) * e(2.4);
      // between the canal's walls it looks from above, or it would sit on his back at every turn
      low += ((plan.zone?.(p.pos.x, p.pos.z) === 'canal' && h < 3 ? 1 : 0) - low) * e(2.5);
      // the street before him and behind him, a wall or a terrace does not count as a slope
      const at = d => clamp((plan.ground(p.pos.x + s * d, p.pos.z + c * d) - g) / Math.abs(d), -.34, .34), a = at(9), b = at(-8), way = Math.abs(a) < .33 ? a : 0, back = b < .33 ? Math.max(0, b) : 0;
      rise += (way - rise) * e(1.8);
      // a tower that stands before him and near wants to be looked up at
      const t = plan.CHURCH; let k = 0; if (t && !under) { const dx = t.x - p.pos.x, dz = t.z - p.pos.z, d = Math.hypot(dx, dz), f = (dx * s + dz * c) / (d || 1); k = clamp((f - .8) / .15, 0, 1) * clamp((75 - d) / 45, 0, 1) * clamp((d - 6) / 8, 0, 1); } tall += (k - tall) * e(1.6);
      out.up = up; out.pitch = (under ? .24 : .15 + Math.atan(back) * .8 + low * .5) * (1 - up) + .3 * up; const D = under ? 6.2 : 8.8 + 3.4 * up, cp = Math.cos(out.pitch); let hit = D; from.set(p.pos.x, y + 1.35, p.pos.z);
      for (const w of [-.16, 0, .16]) { const q = G.physics.raycast(from, dir.set(-Math.sin(yaw + w) * cp, Math.sin(out.pitch), -Math.cos(yaw + w) * cp), D + .6, only); if (q) hit = Math.min(hit, q.distance - .5); }
      hit = Math.max(4.6, hit); near = fresh ? hit : near + (hit - near) * (1 - Math.exp(-(hit < near ? 9 : 1.8) * real)); out.dist = Math.min(D, near);
      const want = under ? .04 : (.2 + rise * .28 + tall * .07 - low * .12) * (1 - up) + (.1 + tall * .06) * up; tilt += (want - tilt) * e(2.6); out.tilt = tilt; fresh = false; return out;
    },
  };
}

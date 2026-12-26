// THE CHILD (Hana): legs, soles, the circle, the fall, the landing. Plain numbers. RUN, HANG ON, LET GO.
//   THE LAW: she never gives energy. S.sum = v*v/2 + g*h is in every step; S.gain counts what came from anything but legs (it must stay 0). Slope changes height into speed, the circle speed into height.
export const B = {
  g: 20, run: 9, legs: 17,          // legs alone: up to run m/s on the flat; from there on only the slope makes one faster
  slip: .035, stand: .5, brake: 1.1,  // friction of the soles in g: stick forward, no stick, stick backward
  grip: 30, turn: 4.2,              // sideways: turns the way and never costs speed; grip / v, but no more than turn
  airTurn: 1.15, tip: 1.9,          // in the free flight, and on the line (rad/s)
  drag: .0004, grass: .01, arm: .001, knees: .8, hard: 26, roll: .75, // air free; grass: she is slowest with her feet on the ground, 22 m/s down the plain slope; hanging on; knees: this part of what goes into the ground she runs out again (never more than there was); from how many m/s straight into the ground she tumbles, and how long
  save: .4, soft: 23,               // SHE BRAKES HIS FALL: with the hand open she throws herself against it in the last save seconds, down to soft m/s straight down. It only takes; whoever closes his hand in time keeps what this costs
  stick: .22,                       // so far she still finds the ground with her feet when she only runs
};
// THE ONE TIME THE LAW IS BROKEN (LOU's idea): in the last night she carries him. He only hangs; where she goes, h.p and h.v, is hers
function hang(S, dt) {
  const b = S.body, h = S.her, p = b.p, v = b.v, k = Math.exp(-.9 * dt); S.t += dt; v.x = h.v.x + (v.x - h.v.x) * k + S.wish.x * 2.2 * dt; v.z = h.v.z + (v.z - h.v.z) * k + S.wish.z * 2.2 * dt; v.y += -B.g * dt; p.x += v.x * dt; p.y += v.y * dt; p.z += v.z * dt;
  const dx = p.x - h.p.x, dy = p.y - h.p.y, dz = p.z - h.p.z, d = len(dx, dy, dz) || 1; if (d > h.L) { const x = dx / d, y = dy / d, z = dz / d, out = (v.x - h.v.x) * x + (v.y - h.v.y) * y + (v.z - h.v.z) * z; p.x = h.p.x + x * h.L; p.y = h.p.y + y * h.L; p.z = h.p.z + z * h.L; if (out > 0) { v.x -= out * x; v.y -= out * y; v.z -= out * z; } }
  const y = Math.max(0, S.land.height(p.x, p.z)) + .6; /* she lifts him off the water, too (Tess) */ if (p.y < y) { p.y = y; v.y = Math.max(0, v.y); } b.ground = false; b.air += dt; b.slide = b.tumble = 0; h.T = 1; h.brake = 0; b.speed = len(v.x, v.y, v.z); if (Math.hypot(v.x, v.z) > 1.5) b.face = Math.atan2(v.x, v.z); S.sum = b.speed * b.speed / 2 + B.g * p.y; S.gain = 0;
}
const n = {}, W = {}, m = {}, len = (x, y, z) => Math.sqrt(x * x + y * y + z * z);
export function step(S, dt) {
  if (S.last === 'carry' && S.her.planted) return hang(S, dt);
  const b = S.body, h = S.her, p = b.p, v = b.v, w0 = S.wish, wl = Math.min(1, Math.hypot(w0.x, w0.z)); let w = w0; S.t += dt;
  const tight0 = h.T > 0; let legs = 0, lost = 0; const E0 = len(v.x, v.y, v.z) ** 2 / 2 + B.g * p.y;
  if (b.tumble > 0) b.tumble = Math.max(0, b.tumble - dt); const awake = b.tumble > 0 ? 0 : 1;
  if (b.ground) {
    S.land.normal(p.x, p.z, n); const sp = len(v.x, v.y, v.z), hs = Math.hypot(v.x, v.z), along = hs > .3 && wl > .05 ? (w.x * v.x + w.z * v.z) / hs : wl;
    // with his nose at a rock, slower than walking: the stick runs him ROUND it, to where he is going already, or else to the side where it falls (Moss)
    if (sp < 5 && wl > .05 && awake) { S.land.normal(p.x + w0.x * 1.2, p.z + w0.z * 1.2, m); if (n.y < m.y) { m.x = n.x; m.y = n.y; m.z = n.z; } const st = Math.max(0, Math.min(1, (.7 - m.y) / .12)) * Math.min(1, (5 - sp) / 2); if (st > 0) { const nh = Math.hypot(m.x, m.z), ux = -m.x / nh, uz = -m.z / nh, up = w0.x * ux + w0.z * uz; if (up > 0) { const h = S.land.height, tv = -v.x * uz + v.z * ux, sd = Math.abs(tv) > .8 ? Math.sign(tv) : h(p.x - uz * 3, p.z + ux * 3) < h(p.x + uz * 3, p.z - ux * 3) ? 1 : -1, k = up * st; w = W; w.x = w0.x - ux * k - uz * sd * k * .9; w.z = w0.z - uz * k + ux * sd * k * .9; } } }
    // legs: push along the ground towards the stick as long as she is slower than legs can be; downhill they reach a little further
    if (wl > .05 && awake) { let tx = w.x, tz = w.z, ty = -(n.x * tx + n.z * tz) / n.y; const tl = len(tx, ty, tz) || 1; tx /= tl; ty /= tl; tz /= tl; const have = v.x * tx + v.y * ty + v.z * tz, want = B.run * wl, a = Math.max(0, Math.min(1, (want - have) / 3)) * B.legs + (ty > 0 && have < want ? B.g * ty * .8 : 0); v.x += tx * a * dt; v.y += ty * a * dt; v.z += tz * a * dt; }
    // turning on the soles: the way turns to the stick, the speed stays
    if (wl > .05 && awake && hs > .5) { const side = (w.x * v.z - w.z * v.x) / hs, k = Math.max(-1, Math.min(1, side * 1.6)) * (along < -.6 ? 0 : 1), a = k * Math.min(B.turn, B.grip / Math.max(sp, 1)) * dt, c = Math.cos(a), s = Math.sin(a), x = v.x * c + v.z * s; v.z = v.z * c - v.x * s; v.x = x; }
    const mu = b.tumble > 0 ? .35 : wl < .05 ? B.stand : along < -.2 ? B.stand + (B.brake - B.stand) * Math.min(1, -along) : B.slip + (hs > B.run ? 0 : 0), sp2 = len(v.x, v.y, v.z), f = Math.min(sp2, mu * B.g * n.y * dt);
    if (sp2 > 1e-6) { const k = 1 - f / sp2; v.x *= k; v.y *= k; v.z *= k; }
    // standing still on a slope with a quiet stick is allowed
    if (wl < .05 && sp2 < .7 && n.y > .8 && !h.planted) { v.x = v.y = v.z = 0; S.sum = B.g * p.y; h.T = 0; b.speed = 0; b.slide = 0; b.air = 0; return; }
  } else if (!h.planted && wl > .05) { const hs = Math.hypot(v.x, v.z); if (hs > 1) { const a = Math.max(-1, Math.min(1, (w.x * v.z - w.z * v.x) / hs)) * B.airTurn * dt, c = Math.cos(a), s = Math.sin(a), x = v.x * c + v.z * s; v.z = v.z * c - v.x * s; v.x = x; } }
  h.brake = 0; if (!b.ground && !h.planted && v.y < -B.soft && b.air > .3) { const t = B.save * .5, up = p.y - S.land.height(p.x + v.x * t, p.z + v.z * t), left = up / -v.y; if (left < B.save) { const a = Math.min(90, (-v.y - B.soft) / Math.max(.05, left) + B.g); v.y += a * dt; h.brake = Math.min(1, a / 50); } }
  { const sp = len(v.x, v.y, v.z), k = 1 - (b.ground ? B.grass : h.planted ? B.arm : B.drag) * sp * dt; v.x *= k; v.y *= k; v.z *= k; }
  legs = len(v.x, v.y, v.z) ** 2 / 2 + B.g * p.y; const E = legs;   // the sum with which she goes into this step: from here on nothing may add to it
  v.y -= B.g * dt; p.x += v.x * dt; p.y += v.y * dt + B.g * dt * dt / 2; p.z += v.z * dt;
  // ---- the circle
  let T = 0; if (h.planted) {
    let dx = p.x - h.p.x, dy = p.y - h.p.y, dz = p.z - h.p.z; const d = len(dx, dy, dz) || 1; if (d >= h.L - .001) {
      dx /= d; dy /= d; dz /= d; p.x = h.p.x + dx * h.L; p.y = h.p.y + dy * h.L; p.z = h.p.z + dz * h.L; const out = v.x * dx + v.y * dy + v.z * dz; v.x -= dx * out; v.y -= dy * out; v.z -= dz * out;
      if (wl > .05) { const hs = Math.hypot(v.x, v.z); if (hs > .6) { const a = Math.max(-1, Math.min(1, (w.x * v.z - w.z * v.x) / hs)) * B.tip * dt * Math.min(1, hs / 5), up = -dy, c = Math.cos(a), s = Math.sin(a), ax = -dx, ay = up, az = -dz; /* about the line itself: no work */ const q = ax * v.x + ay * v.y + az * v.z, cx = ay * v.z - az * v.y, cy = az * v.x - ax * v.z, cz = ax * v.y - ay * v.x; v.x = v.x * c + cx * s + ax * q * (1 - c); v.y = v.y * c + cy * s + ay * q * (1 - c); v.z = v.z * c + cz * s + az * q * (1 - c); } }
      const v2 = 2 * (E - B.g * p.y), now = v.x * v.x + v.y * v.y + v.z * v.z; if (now > 1e-6) { const k = Math.sqrt(Math.max(0, v2) / now); if (k < 1 || (k < 1.5 && !(h.v.x || h.v.y || h.v.z))) { /* an end that sinks may only take */ v.x *= k; v.y *= k; v.z *= k; } } T = Math.max(0, (v.x * v.x + v.y * v.y + v.z * v.z) / h.L / B.g - dy);
    }
  }
  // ---- the ground
  const y = S.land.height(p.x, p.z), was = b.ground; let on = p.y <= y;
  if (!on && was && !T && p.y - y < B.stick && len(v.x, v.y, v.z) < B.run * 1.35) { on = true; }
  if (on) {
    S.land.normal(p.x, p.z, n); const into = -(v.x * n.x + v.y * n.y + v.z * n.z); p.y = y; if (into > 0 || was) { v.x += into * n.x; v.y += into * n.y; v.z += into * n.z; }
    const v2 = 2 * (E - B.g * p.y), now = v.x * v.x + v.y * v.y + v.z * v.z; if (now > 1e-6 && (now > v2 || (was && into < 3))) { const k = Math.sqrt(Math.max(0, v2) / now); v.x *= k < 1.2 ? k : 1; v.y *= k < 1.2 ? k : 1; v.z *= k < 1.2 ? k : 1; }   // sliding costs nothing but friction, whatever the size of the step
    if (!was) { const sp = len(v.x, v.y, v.z), good = sp / (Math.hypot(sp, Math.max(0, into)) || 1); if (b.air > .12) { S.emit('land', { v: sp, into, good, air: b.air }); if (into > 0 && into <= B.hard && sp > 2) { const k = Math.sqrt(1 + B.knees * into * into / (sp * sp)), l = Math.min(k, 1.6, Math.sqrt(Math.max(0, 2 * (E - B.g * p.y))) / sp); v.x *= l; v.y *= l; v.z *= l; } if (into > B.hard && good < .8) { b.tumble = B.roll; S.emit('tumble', { into }); } } }
    b.ground = true; b.air = 0;
  } else { b.ground = false; b.air += dt; }
  h.T = T; if (T > 0 && !tight0) S.emit('tight', { v: len(v.x, v.y, v.z) });
  b.speed = len(v.x, v.y, v.z); b.slide = b.ground ? Math.max(0, Math.min(1, (b.speed - B.run * .95) / 4)) : 0; if (Math.hypot(v.x, v.z) > .6) b.face = Math.atan2(v.x, v.z);
  if (b.ground && !b.slide && b.speed > .5) { const f = b.foot; b.foot = (b.foot + b.speed * dt / 1.15) % 2; if ((f < 1) !== (b.foot < 1)) S.emit('step', { foot: f < 1 ? 0 : 1 }); }
  S.sum = b.speed * b.speed / 2 + B.g * p.y; S.gain = Math.max(0, S.sum - E - .01);
}

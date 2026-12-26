// THE ROLLING. (Hana)  No three.js in here, so a thousand hands can fly it in node (tools/hands.mjs).
// The ground never travels, it only rises and sinks where the hill is. Every push comes along the normal of the ground, from slope and weight. On top of that the turf holds a little: what stands on you goes with you.
// UP: steep, fast, everything runs apart. DOWN: a hollow, slow, everything rolls together. Nothing: a low hill with a shallow dish on top.
// The stick says where the LOAD goes. The hill slips the other way under it by itself, so the load tips onto the right slope. Push too hard and it is over the edge.
import { base, bump } from './shape.js';
export const T = {
  g: 27, w: 6, rest: 3.4, up: 5.2, down: -3, dish: .3, spring: 190, damp: 24, throwMax: 18.5, snap: 13, mu: .3, fast: .8, call: 26,
  speed: [8, 16, 25], accel: 22, load: 1, gain: 2.4, follow: 17, stiff: 95, turf: 11, dare: .84, grow: .12, big: 1.75, wide: 1.5, slip: 8, swallow: 5, risk: .5, carry: 3, under: 14, seeR: 1.55,
  air: .02,
};
//   m mass, r radius of the body, c how fast the turf takes it along [along, across], roll: drag against the still ground, bounce
export const KIND = {
  ball: { mu: .12, m: .6, r: .95, c: [.25, .25], drag: .008, bounce: .45 }, cow: { m: 1.6, r: 1.4, feet: 4, c: [.7, .7], drag: .012, bounce: .05 }, cart: { mu: .2, m: 2.2, r: 1.5, c: [.2, 1.6], drag: .006, bounce: .08 },
  person: { mu: .62, m: .5, r: .55, feet: 9, c: [.8, .8], drag: .012, bounce: .05 }, goat: { mu: .5, m: .6, r: .7, feet: 5, c: [.7, .7], drag: .012, bounce: .15 },
  sheep: { m: .6, r: .8, feet: 5, c: [.6, .6], drag: .012, bounce: .12 },
};
const lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), E = .05;
export function createSim(o = {}) {
  const H = Object.assign(o.shape || {}, { x: 0, z: 0, vx: 0, vz: 0, h: T.rest, hv: 0, w: T.w, dish: T.dish, fx: 0, fz: 1, lx: 0, lz: 0, loaded: 0, load: 0, still: 0, wasUp: false, grow: 1, cx: 0, cz: 0 }), O = { ...H }, L = [], S = { H, L, t: 0, riding: 0, loadSpeed: 0, events: [], add, step, height, walls: o.walls || [], on: o.on || (() => { }) }; let id = 0;
  function height(x, z) { return base(x, z) + bump(x - H.x, z - H.z, H.h, H.w, H.dish); }
  // the slope of the hill d metres off its middle, and the other way round: how far off is it as steep as this push asks for
  const slope = d => { const w = H.w, q = d * d / (2 * w * w); return d / (w * w) * (-H.h * Math.exp(-q) + 4 * H.dish * Math.exp(-4 * q)); };
  function offset(a, most) { const s = Math.sign(H.h) || 1; most = clamp(most, H.w * .22, H.w * .95); let best = 0, bv = 0; for (let i = 1; i <= 12; i++) { const d = most * i / 12, v = -T.g * slope(d * s), p = v; if (p > bv) { bv = p; best = d; } if (p >= a) return s * d * (1 - (p - a) / Math.max(p, a) * .08); if (i === 12) break; } return s * best; }
  // a wall stands on the ground and rises with it, so the hill runs under it and carries it for a moment; but what rides on him runs into it, unless it is in the air. {x1, z1, x2, z2, h}
  function wall(b, dt) {
    if (S.t - b.climb < .8) return;
    for (const w of S.walls) { const ex = w.x2 - w.x1, ez = w.z2 - w.z1, l2 = ex * ex + ez * ez, k = clamp(((b.x - w.x1) * ex + (b.z - w.z1) * ez) / l2, 0, 1), px = w.x1 + ex * k, pz = w.z1 + ez * k; let dx = b.x - px, dz = b.z - pz; const d = Math.hypot(dx, dz), R = b.r * .75 + .35; if (d > R || d < 1e-5) continue; const top = height(px, pz) + w.h; if (b.y > top - .12) { if (d < .5) b.over = S.t; if (b.y < top + .05 && b.vy < 0) { b.y = top; b.vy *= -.2; } continue; }
      dx /= d; dz /= d; /* nobody stands before a wall for ever: after a breath he climbs over by himself, one after the other */ if ((H.cx * dx + H.cz * dz) < -1.5 && b.on) { if (!(S.t - b.wl < 1)) b.w0 = S.t; b.wl = S.t; if (S.t - b.w0 > .9 + (b.id % 5) * .15) { b.w0 = S.t + .6; b.climb = S.t; b.vy = 11; b.y += .15; b.vx = -dx * 5.5; b.vz = -dz * 5.5; continue; } }
      const v = b.vx * dx + b.vz * dz; b.x = px + dx * R; b.z = pz + dz * R; if (v < 0) { b.vx -= dx * v * 1.35; b.vz -= dz * v * 1.35; if (v < -3) { b.vy = Math.max(b.vy, Math.min(5, -v * .3)); S.on('wall', b, { v: -v, x: px, z: pz }); } } }
  }
  function add(kind, x, z, y = null) { const K = KIND[kind], b = { id: id++, kind, K, x, z, y: y ?? height(x, z), vx: 0, vy: 0, vz: 0, nx: 0, ny: 1, nz: 0, yaw: Math.random() * 6.283, spin: 0, air: 0, on: false, was: 0, rode: 0, best: 0, load: 1, hit: 0, r: K.r }; L.push(b); return b; }
  function step(dt, I) { const n = Math.max(1, Math.ceil(dt * 240)), h = dt / n; for (let i = 0; i < n; i++) sub(h, I); }
  function sub(dt, I) {
    S.t += dt; const both = !!I.still || (!!I.up && !!I.down), up = !!I.up && !both, down = !!I.down && !both;   /* both: he holds still, to lie down */
    // ---- the body of the hill: a stiff spring, so a snap from hollow to hill throws
    if (up && !H.wasUp && H.hv < T.snap) H.hv = Math.min(T.snap, Math.max(H.hv, 0) + T.snap); H.wasUp = up;   /* a snap always throws, from the hollow it throws high */
    const h0 = H.h, d0 = H.dish, tall = Math.pow(H.grow, .85), goal = (up ? T.up : down ? T.down : T.rest) * tall; H.hv += ((goal - H.h) * T.spring - H.hv * T.damp) * dt; H.hv = clamp(H.hv, -T.throwMax * 1.4, T.throwMax); H.h += H.hv * dt; H.dish += ((up || down ? 0 : T.dish) - H.dish) * Math.min(1, dt * 9);
    // ---- who is on me, and where does the middle of them lie
    let m = 0, fl = 0, mx = 0, mz = 0, mvx = 0, mvz = 0; for (const b of L) { if (!b.on) continue; const dx = b.x - H.x, dz = b.z - H.z, q = Math.hypot(dx, dz) / H.w, k = b.K.m * clamp((T.seeR - q) / .5, 0, 1); m += k; if (b.air > .1) fl += k; mx += dx * k; mz += dz * k; mvx += b.vx * k; mvz += b.vz * k; }
    if (m > .01) { fl /= m; mx /= m; mz /= m; mvx /= m; mvz /= m; } let spread = 0; for (const b of L) if (b.on && b.air < .1) spread = Math.max(spread, Math.min(H.w * .8, Math.hypot(b.x - H.x - mx, b.z - H.z - mz))); S.spread = spread; { /* it grows with what it carries: more room, slower to tip, a longer way round */ let n = 0; for (const b of L) if (b.on && b.rode > 1.2) n += b.K.m; H.load += (n - H.load) * dt * .5; const s = 1 + (T.big - 1) * (1 - Math.exp(-Math.max(0, H.load - 1.6) * T.grow / (T.big - 1))); H.grow += (s - H.grow) * Math.min(1, dt * 1.2); H.w += (T.w * H.grow * (down ? 1 + (T.wide - 1) / H.grow : 1) - H.w) * Math.min(1, dt * (down ? 7 : 3.2)); } const push = Math.min(1, Math.hypot(I.x, I.z)); if (m <= .01) H.still += ((both ? 1 : 0) - H.still) * Math.min(1, dt * 14); H.loaded += ((m > .05 ? 1 : 0) - H.loaded) * Math.min(1, dt * 6); H.lx = mx; H.lz = mz;
    // ---- where to: a stick is a wish for speed
    const top = T.speed[up ? 2 : down ? 0 : 1] * (1 + (H.grow - 1) * .3), wx = I.x * top, wz = I.z * top; let ax = (wx - H.vx) * 3.4, az = (wz - H.vz) * 3.4, l = Math.hypot(ax, az), lim = T.accel; if (l > lim) { ax *= lim / l; az *= lim / l; }
    if (both) { ax = -H.vx * 7; az = -H.vz * 7; }
    if (H.loaded > .02 && m > .01) {
      // the load wants to go there: how far must it lie off the summit to be pushed like that? Ask the slope itself, dish and all
      let bx = (wx - mvx) * T.gain, bz = (wz - mvz) * T.gain; l = Math.hypot(bx, bz) || 1e-6; const nx = bx / l, nz = bz / l, d = offset(l, H.w * .95 * T.dare - spread * (1.2 - T.risk * push * push * push)), dx = nx * d, dz = nz * d, sl = -T.g * slope(mx * nx + mz * nz);
      let cx = (mx - dx) * T.stiff + (mvx - H.vx) * T.follow + nx * sl, cz = (mz - dz) * T.stiff + (mvz - H.vz) * T.follow + nz * sl; l = Math.hypot(cx, cz); lim = T.accel * 2; if (l > lim) { cx *= lim / l; cz *= lim / l; }
      if (fl > 0) { /* it is in the air: be under it when it comes down. The stick only leans */ const qx = (mvx + I.x * 5 - H.vx) * 7 + mx * T.under, qz = (mvz + I.z * 5 - H.vz) * 7 + mz * T.under; cx += (qx - cx) * fl; cz += (qz - cz) * fl; }
      const slow = push < .08 && fl < .3 && Math.hypot(H.vx, H.vz) < 6; H.still += ((both || slow ? 1 : 0) - H.still) * Math.min(1, dt * (both ? 14 : 5)); if (both) { /* first be under whoever is still in the air, then stand */ const f = Math.min(1, fl * 1.5); ax = (mvx * f - H.vx) * 7 + mx * 14 * f; az = (mvz * f - H.vz) * 7 + mz * 14 * f; } const u = T.load * H.loaded * (1 - H.still); ax += (cx - ax) * u; az += (cz - az) * u; }
    H.vx += ax * dt; H.vz += az * dt; if (H.loaded > .5 && m > .01 && fl < .5) { /* he never hops away under his load, he slips */ const rx = H.vx - mvx, rz = H.vz - mvz, q = Math.hypot(rx, rz); if (q > T.slip) { const k = 1 - Math.min(1, dt * 40) * (1 - T.slip / q); H.vx = mvx + rx * k; H.vz = mvz + rz * k; } } l = Math.hypot(H.vx, H.vz); if (l > 32) { H.vx *= 32 / l; H.vz *= 32 / l; }
    { /* the turf goes where the stick wants to go, not where he slips to */ const go = H.loaded * (1 - H.still), tx = lerp(H.vx, wx, go), tz = lerp(H.vz, wz, go), q = Math.hypot(tx - H.cx, tz - H.cz), k = Math.min(1, dt * T.carry, dt * lerp(99, T.turf, H.loaded) / Math.max(q, .01)); H.cx += (tx - H.cx) * k; H.cz += (tz - H.cz) * k; } O.x = H.x; O.z = H.z; O.h = h0; O.dish = d0; O.fx = H.fx; O.fz = H.fz; { const l = Math.hypot(H.vx, H.vz); if (l > 1) { H.fx += (H.vx / l - H.fx) * Math.min(1, dt * 4); H.fz += (H.vz / l - H.fz) * Math.min(1, dt * 4); } } H.x += H.vx * dt; H.z += H.vz * dt; if (S.bound) S.bound(H);
    // ---- the things
    let ride = 0; for (const b of L) {
      const K = b.K; b.vy -= T.g * dt; { const a = 1 - T.air * dt; b.vx *= a; b.vz *= a; } b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; if (S.walls.length) wall(b, dt); const y = height(b.x, b.z), e = b.r * .6, gx = (height(b.x + e, b.z) - height(b.x - e, b.z)) / (2 * e), gz = (height(b.x, b.z + e) - height(b.x, b.z - e)) / (2 * e), nl = 1 / Math.hypot(gx, 1, gz); const rx = b.x - H.x, rz = b.z - H.z, q = Math.hypot(rx, rz) / H.w;
      if (b.y <= y + .012) {
        // how fast does the ground rise right here? Only the hill moves it
        const s = clamp((bump(rx, rz, H.h, H.w, H.dish) - bump(b.x - O.x, b.z - O.z, O.h, H.w, O.dish)) / dt, -40, 40), nx = -gx * nl, ny = nl, nz = -gz * nl, vn = b.vx * nx + (b.vy - s) * ny + b.vz * nz;
        if (b.air > .18) { b.hit = Math.max(0, -vn); S.on('land', b, { v: b.hit, air: b.air, near: q }); }
        if (vn < 0) { const j = -vn * (1 + (-vn > 2.5 ? K.bounce : 0)); b.vx += nx * j; b.vy += ny * j; b.vz += nz * j; b.load += (-vn / dt / T.g - b.load) * .06; } if (b.y < y) b.y = y;
        // the turf takes it along where the hill is, and holds it back where the hill is not
        const gr = Math.exp(-q * q * .9), cs = Math.sin(b.yaw), cc = Math.cos(b.yaw); const gc = Math.min(1, gr * 2.2); let ux = b.vx - H.cx * gc, uz = b.vz - H.cz * gc; const al = ux * cs + uz * cc, ac = ux * cc - uz * cs, base_ = (gr + (1 - gr) * .35) * (H.h < -.6 ? 1 + T.swallow * gr : 1), a1 = al * (1 - Math.exp(-K.c[0] * base_ * dt)), a2 = ac * (1 - Math.exp(-K.c[1] * base_ * dt)); b.vx -= cs * a1 + cc * a2; b.vz -= cc * a1 - cs * a2; /* and it grips: slowly nothing slips, fast it does */ { const rux = b.vx - H.cx * gc, ruz = b.vz - H.cz * gc, ru = Math.hypot(rux, ruz), vh = Math.hypot(H.cx, H.cz), mu = ((K.mu ?? T.mu) + H.still * (both ? 1.8 : .3)) * lerp(1, T.fast, clamp((vh - 7) / 6, 0, 1)) * gr; if (ru > 1e-4) { const f = Math.min(1, mu * T.g * dt / ru); b.vx -= rux * f; b.vz -= ruz * f; } } const sp = Math.hypot(b.vx, b.vz); if (sp > .001) { /* the still meadow holds what stands on it: nothing starts to roll by itself, and what falls off comes to rest */ const d = Math.min(sp, lerp(b.kind === 'ball' ? .16 : .34, K.drag, clamp(gr * 6 - .15, 0, 1)) * T.g * dt) / sp; b.vx -= b.vx * d; b.vz -= b.vz * d; }
        if (K.feet && b.on && b.rode > .3) { /* whoever has feet comes closer to the others */ const px = H.x + H.lx - b.x, pz = H.z + H.lz - b.z, l = Math.hypot(px, pz); if (l > .4) { const f = K.feet * Math.min(1, (l - .4) / 1.5) / l * dt; b.vx += px * f; b.vz += pz * f; } }
        /* who has feet and sees a hollow open near by comes to look */ if (K.feet && down && !b.on && q > 1) { const dd = q * H.w; if (dd < T.call) { const f = 13 * dt / dd, v = -(b.vx * rx + b.vz * rz) / dd; if (v < 5) { b.vx -= rx * f; b.vz -= rz * f; } b.called = S.t; } }
        b.air = 0; b.nx += (nx - b.nx) * Math.min(1, dt * 16); b.ny += (ny - b.ny) * Math.min(1, dt * 16); b.nz += (nz - b.nz) * Math.min(1, dt * 16);
        // the nose goes where it runs
        if (sp > 1.2) { let d = Math.atan2(b.vx, b.vz) - b.yaw; d -= 6.28318531 * Math.round(d / 6.28318531); if (b.kind === 'cart' && Math.abs(d) > 1.571) d -= Math.sign(d) * 3.1416; b.yaw += d * Math.min(1, dt * (b.kind === 'cart' ? 2.6 : 3)); }
      } else b.air += dt;
      const was = b.on; b.on = q < (H.h < 0 ? 1.35 : 1.7) + (was ? .3 : 0) && (b.air < 3 && b.y - y < 14); if (b.on && Math.hypot(b.vx - H.vx * .9, b.vz - H.vz * .9) > 9 && q > 1.2) b.on = false; if (b.on) { ride++; b.rode += dt; b.best = Math.max(b.best, b.rode); if (!was) S.on('on', b, {}); } else { if (was) S.on('off', b, { rode: b.rode }); b.rode = 0; }
    }
    // they push each other, by weight
    for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { const a = L[i], b = L[j], dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, R = (a.r + b.r) * .92, d2 = dx * dx + dy * dy + dz * dz; if (d2 > R * R || d2 < 1e-6) continue; const d = Math.sqrt(d2), nx = dx / d, ny = dy / d * .5, nz = dz / d, M = a.K.m + b.K.m, p = (R - d) * .25; a.x -= nx * p * b.K.m / M; a.z -= nz * p * b.K.m / M; b.x += nx * p * a.K.m / M; b.z += nz * p * a.K.m / M; const v = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny + (b.vz - a.vz) * nz; if (v < 0) { const J = -v * 1.25; a.vx -= nx * J * b.K.m / M; a.vy -= ny * J * b.K.m / M; a.vz -= nz * J * b.K.m / M; b.vx += nx * J * a.K.m / M; b.vy += ny * J * a.K.m / M; b.vz += nz * J * a.K.m / M; if (v < -1.5) S.on('bump', a, { v: -v, b }); } }
    S.riding = ride; { let v = 0, n = 0; for (const b of L) if (b.on) { v += Math.hypot(b.vx, b.vz) * b.K.m; n += b.K.m; } v = n ? v / n : Math.hypot(H.vx, H.vz); S.loadSpeed += (v - S.loadSpeed) * Math.min(1, dt * 3); }
  }
  return S;
}

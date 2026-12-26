// THE HANDS. (Knox)  A pilot who sees late, has a thumb that shakes, and steers with one stick and two buttons, nothing else.
//   first:  0.40 s late, big shaky moves, looks 1.2 s ahead, sometimes lets go.      clumsy: 0.25 s late, shaking thumb, looks 2 s ahead, wants to be 12 m high.
//   good:   0.18 s late, calm, looks 2.5 s ahead, wants to be 2.5 m high, folds down slopes, uses what lifts.      hands: nothing at all, hands off.
// const bot = createBot(G, 'clumsy', seed);  G.test.run(60, () => bot.input());   bot.goal = {x, z} or null; null means: towards the sea.
import { MathUtils } from 'three';
const clamp = MathUtils.clamp, wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
export const HANDS = { first: { late: .4, shake: .34, ahead: 1.4, high: 34, err: 9, dip: 14, k: 3.4, idle: .1, see: 14 }, clumsy: { late: .25, shake: .18, ahead: 2, high: 22, err: 5, dip: 5, k: 2.6, idle: .03, see: 22 }, good: { late: .18, shake: .05, ahead: 2.5, high: 1.1, err: .4, k: 2.4, idle: 0, fold: true, see: 26 }, hands: null };
export function createBot(G, kind = 'clumsy', seed = 7) {
  const K = HANDS[kind]; let r = seed * 7919 + 13, t = 0, sx = 0, sy = 0, off = 0, offT = 0, blank = 0, plan = 0, course = 0, fold = false, foldT = 0; const past = [], out = { x: 0, y: 0, fold: false, brake: false }, rnd = () => (r = (r * 16807) % 2147483647) / 2147483647, n = () => rnd() + rnd() + rnd() - 1.5;
  const B = { kind, goal: null, land: false, get course() { return course; }, input(dt = 1 / 60) {
    if (!K) { out.x = out.y = 0; out.fold = out.brake = false; return out; } t += dt; const F = G.flight, H = G.land.height;
    past.push({ t, x: F.pos.x, y: F.pos.y, z: F.pos.z, vx: F.vel.x, vy: F.vel.y, vz: F.vel.z, s: F.speed }); let q = past[0]; while (past.length > 2 && past[1].t <= t - K.late) q = past.splice(0, 1) && past[0];
    // the thumb shakes: a slow wander, not white noise
    sx += (-sx * 3 + n() * 9 * K.shake) * dt * 4; sy += (-sy * 3 + n() * 9 * K.shake) * dt * 4; if (t > offT) { offT = t + 1.5 + rnd() * 2; off = n() * K.err; if (rnd() < K.idle * 3) blank = t + .4 + rnd() * .8; } if (t < blank) { out.x = sx * .3; out.y = sy * .3; out.fold = out.brake = false; return out; }
    const v = Math.max(12, Math.hypot(q.vx, q.vz)), psi = Math.atan2(q.vx, -q.vz);   // 0 = towards the sea
    // where to? every half second: a few headings, the one whose ground falls away, that has something near, and that leads on
    if ((plan -= dt) <= 0) { plan = .5; let best = 0, bc = 1e9; const gx = B.goal ? Math.atan2(B.goal.x - q.x, -(B.goal.z - q.z)) : clamp(-q.x / 900, -.5, .5) * Math.max(0, Math.abs(q.x) - 500) / 400; const L = K.see && G.air?.next?.(q, 750), la = L ? wrap(Math.atan2(L.pos.x - q.x, -(L.pos.z - q.z)) - psi) : 9, tries = [-.7, -.525, -.35, -.175, 0, .175, .35, .525, .7]; if (Math.abs(la) < .8) tries.push(la); for (const a of tries) { const h = psi + a, sn = Math.sin(h), cs = -Math.cos(h); let c = Math.abs(a) * 5 + Math.abs(wrap(h - gx)) * (B.goal ? 60 : 34), top = -1e9, h0 = H(q.x, q.z); for (const s of [1.2, 2.4, 3.8, 5.5]) { const y = H(q.x + sn * v * s, q.z + cs * v * s); top = Math.max(top, y); c += (y - h0) * .28; } const up = Math.max(0, top + K.high - q.y), can = Math.max(0, (q.s * q.s - 400) / 28); c += up * .5 + Math.max(0, up - can) * 4; /* have I the speed for that hill? */ if (K.see) for (const e of G.air?.list || []) { const dx = e.pos.x - q.x, dz = e.pos.z - q.z, d = Math.hypot(dx, dz); if (e.spent < .2 && e.kind !== 'cold' && dz < 0 && d < v * 9 && Math.abs(wrap(Math.atan2(dx, -dz) - h)) < .12) c -= K.see; } if (c < bc) { bc = c; best = h; } } course = best; }
    const e = wrap(course - psi); out.x = clamp(e * 1.9 + sx, -1, 1);
    // how high? the highest ground within the time I look ahead, plus what I dare, plus my error
    const sn = Math.sin(psi + e * .5), cs = -Math.cos(psi + e * .5), want0 = (K.dip && (t % 9) < 3.2 && H(q.x + sn * v * 2, q.z + cs * v * 2) < H(q.x, q.z) - 6 ? K.dip : K.high) + off, foot = K.see && G.air?.next?.(q, 170), want = foot && Math.abs(foot.pos.x - q.x) < 60 ? Math.min(want0, K.dip ? K.dip * .9 + 2 + off * .4 : 1.5) : want0; /* he has learned: into the foot of it */ let g = -9, first = 1e9; for (const s of [.35, .7, 1.05, 1.4]) { const d = v * K.ahead * s, y = H(q.x + sn * d, q.z + cs * d) + want; g = Math.max(g, (y - q.y) / d); if (s === .35) first = (y - q.y) / d; } let gam = Math.atan(g); const now = Math.atan2(q.vy, v);
    const lift = G.air?.inside && K.see; if (lift) gam = .5; else if (q.s < 22 && F.agl > 6) gam = Math.min(gam, -.25); else if (q.s < 30) gam = Math.min(gam, .03); gam = clamp(gam, -.75, .6);
    out.y = clamp((now - gam) * K.k - gam * .9 + sy, -1, 1);
    // low down the stick is a height (Juno #46): let go 6 m, half way 1.4 m, at the rim 6 cm. Ease off when the ground comes up at you
    if (F.agl < 22 && !lift && q.s > 20) { const w = (K.dip && want > 8 ? 9 : Math.max(.12, want)), here = (H(q.x + sn * v * .2, q.z + cs * v * .2) - H(q.x, q.z)) / (v * .2), y = w > 6 ? -(w - 6) * .05 : 1 - Math.pow(w / 6, .48); let rise = 0; for (const s of [.35, .6, .9]) rise = Math.max(rise, (H(q.x + sn * v * s, q.z + cs * v * s) - H(q.x, q.z)) / (v * s) - here); out.y = clamp(y - rise * (K.fold ? 3.2 : 2) + sy * .7, -1, 1); /* where the ground curls up in front of me I ease off in time */ }
    if (K.fold) { foldT -= dt; const down = gam < -.2 && F.agl > 14; if (down) foldT = .25; out.fold = foldT > 0; } else out.fold = kind === 'clumsy' && F.agl > 45 && gam < -.15 && (t % 7) < 2.5;
    out.brake = B.land && F.agl < 12; if (B.land && F.agl < 14) { out.y = clamp((now + .05) * 2, -1, 1); out.fold = false; } return out;
  } };
  return B;
}

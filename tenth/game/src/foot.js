// THE FOOT (Juno). A runner on a mountain at night. Pure numbers, fixed step 1/120, no picture.
//   Stick: where he wants to run. Button: his foot. Press around the touch and it PUSHES; hold it and the leap goes further. No press: he trots by himself.
//   What the ground does: falls away under him = it gives (speed), rises against him = it takes. Nothing else makes speed.
export const T = { dt: 1 / 120, g: 21, floaty: .56,          // m/s²; holding makes him lighter while he rises
  trot: 7.6, hop: 2.3, turn: 3.4, air: 1.5,                   // m/s he reaches without the button; a trotting step's lift; how fast he bends his way (rad/s on the ground step, in the air)
  beat: .3, past: .25, early: .15, late: .10, best: .045,                          // s before and after the touch that still count, and the heart of it
  push: 4, lift: 4, keep: .995,                           // m/s forward for a perfect push at a walk, m/s up; what a step costs
  feel: .80, bite: .6, max: 46, thin: .0021,                 // how much of the ground's slope turns into speed; into a rise it costs more; air
  stone: 2, falls: -.16, floor: .04, hard: 1.25, worth: 6,    // THE STONE (Knox): held in the air he falls this many times as fast; ground that falls away this much takes him and gives this much more; ground that rises floors him; the sign shows only what pays by so many m/s
  save: 1.7, miss: .80, brake: .26, soft: .22, fall: 27 };                        // pressed wrong; how much of what is over a trot a foot takes away that does not push; the slope it still gets; m/s into the ground that floor him
const cl = (v, a, b) => Math.min(b, Math.max(a, v)), H = Math.hypot;
export function createFoot(ground, o = {}) {
  const P = { ...T, ...o }, n = [0, 1, 0], normal = (x, z) => { const e = .45, a = ground(x + e, z) - ground(x - e, z), b = ground(x, z + e) - ground(x, z - e), l = H(a, 2 * e, b); n[0] = -a / l; n[1] = 2 * e / l; n[2] = -b / l; return n; };
  const F = { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, dir: 0, speed: 0, air: 0, on: true, since: 9, pressed: -9, tap: -9, ham: 0, due: 0, t: 0, held: false, fire: .3, steps: 0, good: 0, row: 0, down: 0, last: null, ev: [], P,
    reset(x, z, dir = 0) { Object.assign(F, { x, z, y: ground(x, z), vx: 0, vy: 0, vz: 0, dir, speed: 0, air: 0, since: 9, pressed: -9, row: 0, down: 0, fire: .3, ev: [], push: 0, hard: null, owes: 0, told: 0 }); } };
  // quality of a press dt seconds away from the touch (minus = before it): 1 in the heart, 0 at the edges
  const grade = d => { const a = Math.abs(d), w = d < 0 ? P.early : P.late; return a <= P.best ? 1 : a >= w ? 0 : 1 - (a - P.best) / (w - P.best); };
  F.gift = false; F.stone = false; F.push = 0; F.owes = 0; F.told = 0; F.g = 0;
  // what the ground gives or takes on this step. The mountain gives itself only to a foot that pushes; legs that do not, brake
  function take(q) { const v = F.speed; if (v < .5) return; const k = F.g > 0 ? P.soft + (1 - P.soft) * q : 1; let s2 = Math.max(0, v * P.keep + F.g * k); if (q < 1) s2 -= Math.max(0, s2 - P.trot) * P.brake * (1 - q); s2 = Math.min(P.max, Math.max(s2, Math.min(v, P.trot * .62))); F.vx *= s2 / v; F.vz *= s2 / v; F.speed = s2; }
  function kick(q) {                                          // the foot really pushes: along the way he runs, and up; less forward the faster he is, never less high
    const k = q * P.push / (1 + F.speed / 11), c = Math.sin(F.dir), s = -Math.cos(F.dir); F.vx += c * k; F.vz += s * k; F.vy = Math.max(F.vy, 0) + q * P.lift + Math.min(3.2, F.speed * .07) * q; F.push = q; F.good++; F.row++; F.ev.push({ n: 'push', q, x: F.x, y: F.y, z: F.z, speed: F.speed });
  }
  // a hard landing waits for his foot as long as any other: until .10 s after the touch a clean one still saves him (Gil)
  const floor = (into, slope) => { F.down = .75; F.row = 0; F.told = F.owes = 0; F.hard = null; F.vx *= .2; F.vz *= .2; F.vy = 0; F.ev.push({ n: 'fall', into, slope }); };
  F.step = (I, dt = P.dt) => {
    F.t += dt; { const w = cl((F.speed - 2) / 24, 0, 1) ** .8; F.fire += (w - F.fire) * (1 - Math.exp(-dt * (w > F.fire ? 1.5 : .9))); } const press = I.a && !F.held; F.held = !!I.a; if (F.down > 0) { F.down -= dt; F.vx *= .94; F.vz *= .94; F.y = ground(F.x, F.z); F.speed = H(F.vx, F.vz); if (F.down <= 0) F.ev.push({ n: 'up' }); return F; }
    // one leap, one press: the first one counts. Whoever hammers is always too early
    if (press) { F.ham = F.t - F.tap < P.beat ? F.ham + 1 : 0; F.tap = F.t; } if (press && F.ham >= 3) { if (!F.told && F.air > .1) { F.told = 1; F.pressed = -9; } }   /* four quick ones in a row are hammering, and that is never right, not even when his hops are so short that any press would fit (Tess) */
    else if (press) { if (F.since < P.late && F.owes) { const q = grade(F.since); if (q > .05 && !(F.hard && F.hard.into > P.fall * (1 + P.save * q))) { F.owes = 0; F.hard = null; take(1); kick(q); } } else if (F.air > .1 && F.since < P.past && !F.told && !F.gone && F.look().t > F.since) { F.gone = 1; F.ev.push({ n: 'late', by: F.since }); } else if (F.air > .1 && !F.told) { F.told = 1; F.pressed = F.t; F.stone = F.gift && P.stone > 1; } }
    if (F.owes && F.since >= P.late) { F.owes = 0; if (F.hard) { floor(F.hard.into, F.hard.slope); return F; } take(0); }
    F.since += dt; const m = Math.min(1, H(I.x, I.z)); if (m > .15) { let d = Math.atan2(I.x, -I.z) - F.dir; d -= Math.PI * 2 * Math.round(d / Math.PI / 2); const r = P.air / (1 + F.speed * .035) * dt; F.want = d; F.bend = cl(d, -r, r); const c = Math.cos(F.bend), s = Math.sin(F.bend), x = F.vx * c - F.vz * s; F.vz = F.vx * s + F.vz * c; F.vx = x; F.dir += F.bend; }
    // flight
    if (F.stone && !F.held) { F.stone = false; if (F.t - F.pressed > .2) F.told = 0; /* he let go in time: his foot is his own again. Tapping does not get it back */ } const light = F.stone && F.t - F.pressed > .06 ? P.stone : F.held && F.vy > 0 && F.push > 0 ? P.floaty : 1; F.vy -= P.g * light * dt; const v = H(F.vx, F.vz), drag = 1 - P.thin * v * dt * 1; F.vx *= drag; F.vz *= drag; F.x += F.vx * dt; F.y += F.vy * dt; F.z += F.vz * dt; F.air += dt; F.speed = H(F.vx, F.vz);
    const g = ground(F.x, F.z); if (F.y > g) return F;
    // the touch
    F.y = g; const stone = F.stone && F.t - F.pressed > P.early; F.stone = false; normal(F.x, F.z); const into = -(F.vx * n[0] + F.vy * n[1] + F.vz * n[2]); F.steps++; F.gone = 0; F.since = 0; let lie = 0; const flew = F.air; F.air = 0; F.push = 0;
    if (F.speed > 1) { const ux = F.vx / F.speed, uz = F.vz / F.speed, slope = -(ux * n[0] + uz * n[2]) / n[1];           // + = it rises in front of him
      // his fall turns into way along the ground: downhill it is given back to him, uphill it is lost
      const gain = -slope * Math.max(0, -F.vy) * (slope < 0 ? P.feel * (stone ? P.hard : 1) : P.bite) - slope * P.g * .10; lie = slope; F.g = gain; const right = F.told ? grade(F.pressed - F.t) : 0;
      if (stone ? slope > P.floor && into > 9 : into > P.fall * (1 + P.save * right) && slope > -.2 || slope > 1.05 && F.speed > 12) { if (!stone && !F.told && into <= P.fall * (1 + P.save) && !(slope > 1.05 && F.speed > 12)) F.hard = { into, slope }; else { floor(into, slope); return F; } } F.last = { slope, gain, into, flew }; }
    const w = F.want || 0, r = P.turn / (1 + F.speed * .05) * .12, b = cl(w, -r, r); if (m > .15) { const c = Math.cos(b), s = Math.sin(b), x = F.vx * c - F.vz * s; F.vz = F.vx * s + F.vz * c; F.vx = x; F.dir += b; }
    if (F.speed < P.trot && m > .15) { const k = (P.trot * m - F.speed) * .45; if (k > 0) { F.vx += Math.sin(F.dir) * k; F.vz -= Math.cos(F.dir) * k; } } else if (m <= .15) { F.vx *= .82; F.vz *= .82; }
    F.vy = m > .15 ? P.hop : 0; if (F.vy) { const ux = F.vx / (F.speed || 1), uz = F.vz / (F.speed || 1), sl = -(ux * n[0] + uz * n[2]) / n[1]; F.vy += cl(sl, -1.2, .7) * F.speed * (sl < 0 ? .72 : 1); }
    F.ev.push({ n: 'step', into, slope: F.last?.slope || 0, speed: F.speed, x: F.x, y: F.y, z: F.z, flew });
    if (F.told) { const q = stone ? (lie < P.falls ? 1 : 0) : grade(F.pressed - F.t); F.told = 0; if (q > .05) { take(q); kick(q); } else { const c = F.pressed === -9 ? 1 : P.miss; /* who hammers hears that it is wrong, but it costs him no more than running does (Tess) */ F.vx *= c; F.vz *= c; F.speed *= c; F.row = 0; take(0); F.ev.push({ n: 'miss' }); } } else F.owes = 1;
    return F;
  };
  // where and when he comes down, if he does nothing more: the light on the ground that tells his thumb when
  F.land = { x: 0, y: 0, z: 0, t: 0, slope: 0 };
  F.look = () => { let { x, y, z, vx, vy, vz } = F, t = 0; const h = 1 / 60; while (t < 3) { vy -= P.g * (F.stone ? P.stone : F.held && vy > 0 && F.push > 0 ? P.floaty : 1) * h; const a = y - ground(x, z); x += vx * h; y += vy * h; z += vz * h; const b = y - ground(x, z); if (b <= 0) { const k = a > b ? Math.max(0, a) / (Math.max(0, a) - b) : 0; x -= vx * h * (1 - k); z -= vz * h * (1 - k); t += h * k; break; } t += h; } const L = F.land; L.x = x; L.z = z; L.y = ground(x, z); L.t = t; normal(x, z); L.slope = F.speed > 1 ? -((vx * n[0] + vz * n[2]) / F.speed) / n[1] : 0; return L; };
  // if he let himself fall NOW, where and when would he land, and what would that ground do? verdict 1: it pays; -1: it floors him; 0: nothing to say. Sign, sound and foot ask the same law. Call it once a frame
  F.drop = { x: 0, y: 0, z: 0, t: 0, slope: 0, verdict: 0 };
  F.dropAt = () => { const D = F.drop; D.verdict = 0; if (!F.gift || F.air < .12 || F.down > 0 || F.speed < 6) return D; let { x, y, z, vx, vy, vz } = F, t = 0; const h = 1 / 60; while (t < 2.5) { vy -= P.g * P.stone * h; x += vx * h; y += vy * h; z += vz * h; t += h; if (y <= ground(x, z)) break; } if (t < .2 && !F.stone) return D; const L = F.look(), v1 = Math.max(0, P.g * L.t - F.vy), k = P.g * .1; normal(x, z); D.x = x; D.z = z; D.y = ground(x, z); D.t = t; D.slope = -((vx * n[0] + vz * n[2]) / F.speed) / n[1];
    const into = -(vx * n[0] + vy * n[1] + vz * n[2]), gain = -D.slope * (Math.max(0, -vy) * P.feel * P.hard + k), other = -L.slope * (v1 * (L.slope < 0 ? P.feel : P.bite) + k); D.verdict = D.slope < P.falls ? (F.stone || gain - other > P.worth ? 1 : 0) : D.slope > P.floor && into > 9 ? -1 : 0; return D; };
  F.normal = normal; return F;
}

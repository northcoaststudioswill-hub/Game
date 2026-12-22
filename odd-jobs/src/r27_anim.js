// ===== r27_anim.js (round 23, area "anim"): the character you control moves with weight =====
// Owner: "3rd agent working on animations for controlled character with movement weapons getting in and out of cars etc"
// Player rig only (Zeke, Will, Erin and the chapter 4 rotation all use buildPlayerRig). NPC animation is untouched.
//  - Gait with planted feet: the stance foot moves back exactly as fast as the body moves forward (no sliding),
//    walk -> jog -> sprint with a flight phase, the swing leg tucks to clear the ground, hips ride the stance leg.
//  - Feet never sink: each grounded foot is checked against the terrain (gH21) and sidewalk slabs (walkH23); a leg
//    that would sink splays out instead (one solver serves walking, landing crouches and heavy swings).
//  - Idle: breathing, weight shift with contrapposto, glances, and a fidget every few seconds (per star).
//  - Start / stop lean from acceleration, turn lean (bank), slope lean, jump tuck, fall reach, double-jump flip, landing squash.
//  - Tools: a hold pose for every tool, and a swing that reaches its contact pose on the frame weapons7 registers the hit
//    (hits are instant there), then follows through and recovers. Damage and hit logic are untouched.
//  - Cars: walk to the driver door, open it, step in and sit, close it (about 0.85 s); out is the reverse (about 0.6 s).
//    Uses car.mesh.userData.door27 / seat27 from r27_cars when present, otherwise a door-less version. Input skips ahead.
const M27anim = { err: 0, firstErr: '', foot: 0, gaitFrames: 0, idleFrames: 0, fidgets: 0, jumps: 0, flips: 0, lands: 0, kicks: 0, swings: 0, spins: 0, sprayFrames: 0,
  enters: 0, exits: 0, fast: 0, aborts: 0, doors: 0, doorless: 0, otherSide: 0, teleportStart: 0, seatedVis: 0, seatedFrames: 0, hidden: 0, sinkFix: 0, armClear: 0, maxSink: 0, maxFloat: 0, teleports: 0, ms: 0, msMax: 0, last: '' };
function err27anim(e) { M27anim.err++; if (!M27anim.firstErr) M27anim.firstErr = String(e && e.stack || e).slice(0, 400); }
const LR27anim = 1.09, FOFF27anim = 0.093; // leg length hip joint -> sole (rig units); hips.y 1.0 puts the sole where it always stood
const sm27anim = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const ease27anim = t => t * t * (3 - 2 * t);
const now27anim = () => (typeof performance !== 'undefined' && performance.now) ? performance.now() : 0;
// one reusable pose record (no per-frame allocation)
const PZ27anim = { hipY: 1, hipX: 0, hipRX: 0, hipRY: 0, hipRZ: 0, tX: 0, tY: 0, tZ: 0, hX: 0, hY: 0, hZ: 0, lLx: 0, lLz: 0, lLs: 1, lRx: 0, lRz: 0, lRs: 1, aLx: 0, aLz: 0, aRx: 0, aRz: 0, toolX: 0.25, toolZ: 0, bank: 0, sqY: 1, stL: 1, stR: 1, dgL: 0, dgR: 0 };
function resetPZ27anim(Z) { Z.hipY = 1; Z.hipX = Z.hipRX = Z.hipRY = Z.hipRZ = 0; Z.tX = Z.tY = Z.tZ = 0; Z.hX = Z.hY = Z.hZ = 0; Z.lLx = Z.lLz = Z.lRx = Z.lRz = 0; Z.lLs = Z.lRs = 1; Z.aLx = Z.aRx = 0.04; Z.aLz = -0.06; Z.aRz = 0.06; Z.toolX = 0.25; Z.toolZ = 0; Z.bank = 0; Z.sqY = 1; Z.stL = Z.stR = 1; Z.dgL = Z.dgR = 0; }
function applyPZ27anim(r, Z) {
  r.hips.position.y = Z.hipY; r.hips.position.x = Z.hipX; r.hips.rotation.set(Z.hipRX, Z.hipRY, Z.hipRZ);
  r.torso.rotation.set(Z.tX, Z.tY, Z.tZ); r.head.rotation.set(Z.hX, Z.hY, Z.hZ);
  r.legL.rotation.x = Z.lLx; r.legL.rotation.z = Z.lLz; r.legL.rotation.y = 0; r.legL.scale.y = Z.lLs;
  r.legR.rotation.x = Z.lRx; r.legR.rotation.z = Z.lRz; r.legR.rotation.y = 0; r.legR.scale.y = Z.lRs;
  r.armL.rotation.x = Z.aLx; r.armL.rotation.z = Z.aLz; r.armL.rotation.y = 0; r.armR.rotation.x = Z.aRx; r.armR.rotation.z = Z.aRz; r.armR.rotation.y = 0;
  const g = r.root.userData.sc23; if (g && r.sc23) { const k = r.sc23, sy = Z.sqY, sx = 1 + (1 - sy) * 0.5; g.rotation.z = Z.bank; g.scale.set(k * sx, k * sy, k * sx); g.position.y = 0.375 * k * sy; }
  if (typeof W7 !== 'undefined' && W7.mesh && W7.mesh.parent === r.armR) { W7.mesh.rotation.x = Z.toolX; W7.mesh.rotation.z = Z.toolZ; }
}
// per-rig state (a new rig on a chapter or star switch starts fresh)
function g27anim(r) {
  if (r.g27a) return r.g27a;
  return (r.g27a = { phi: 0, v: 0, vPrev: 0, acc: 0, px: P.x, pz: P.z, pyaw: P.yaw, bank: 0, ground: true, airT: 0, airW: 0, prevVy: 0, prevJumps: 0, lead: 0, flipT: -1, landT: -1, landStr: 0,
    kickE: -1, prevKick: 0, atkE: -1, atkType: '', prevAtk: 0, swingN: 0, spinW: 0, sprayW: 0, idleT: 0, fidT: 2 + Math.random() * 3, fid: null, fidE: 0, fidDur: 0, shift: 0, shiftT: 2, shiftTgt: 0,
    settle: -1, peakV: 0, seed: Math.random() * 6, act: null, snap: new Float32Array(10) });
}
function groundH27anim(x, z) { let h = typeof gH21 === 'function' ? gH21(x, z) : 0; if (typeof walkH23 === 'function') { const w = walkH23(x, z); if (w > h) h = w; } return h; }
function star27anim() { try { const s = LV().star; return typeof s === 'string' ? s : 'zeke'; } catch (e) { return 'zeke'; } }

// ---------- hold poses: [armR x, armR z, tool x, armL x (NaN = free), armL z, tool z]; tools hang along -y from the hand ----------
const HOLD27anim = {
  plunger: [-0.75, 0.12, -1.7, NaN, 0, 0],       // up and forward, like a sword at the ready
  wrench: [-1.05, -0.22, -2.45, -0.75, 0.32, 0], // over the shoulder, left hand near the grip
  skillet: [-0.62, 0.14, -1.95, NaN, 0, 0],      // up, pan face forward, ready to bonk
  rake: [-0.55, 0.04, -2.2, -0.95, 0.36, 0],     // two hands, carried upright across the body
  snake: [-0.45, 0.1, 0.25, NaN, 0, 0],          // the coil at the hip
  jet: [-1.15, -0.04, -0.36, -1.0, 0.4, 0],      // nozzle level, both hands
  zucchini: [-0.7, 0.1, -1.9, NaN, 0, 0],        // held up like a prize
  slushie: [-0.78, 0.06, 0.78, NaN, 0, 0],       // cup upright in front
  selfie: [-1.1, 0.15, -1.6, NaN, 0, 0],         // stick up, phone out
  cooler: [-0.6, -0.1, 0.6, -0.62, 0.34, 0],     // cooler upright in front, both hands
};
// ---------- swings: keyframes [armR x, armR z, tool x, armL x, armL z, torso x, torso y, hip drop, head x] ----------
// The hit is registered on the frame you press, so 'hit' is reached within tc (two frames); 'cock' only bends the path of the smear.
const N27a = NaN;
const ATK27anim = {
  slashF: { tc: 0.035, tf: 0.15, tr: 0.38, cock: [-1.3, 0.75, -0.5, N27a, 0, 0.0, -0.9, 0.02, 0], hit: [-1.5, 0.36, -0.08, -0.35, -0.3, 0.12, 0.0, 0.04, 0.02], thru: [-1.4, -0.25, -0.12, -0.5, -0.45, 0.18, 0.95, 0.06, 0.06] },
  slashB: { tc: 0.035, tf: 0.15, tr: 0.38, cock: [-1.35, -0.55, -0.3, N27a, 0, 0.0, 0.8, 0.02, 0], hit: [-1.5, 0.2, -0.08, -0.3, -0.35, 0.12, 0.0, 0.04, 0.02], thru: [-1.45, 0.85, -0.12, -0.4, -0.5, 0.16, -0.9, 0.06, 0.05] },
  chop: { tc: 0.055, tf: 0.2, tr: 0.62, cock: [-3.0, 0.1, -0.35, -2.7, -0.1, -0.24, 0, 0, -0.15], hit: [-1.05, 0.0, -0.22, -1.1, 0.34, 0.4, 0, 0.17, 0.16], thru: [-0.72, 0.0, -0.18, -0.82, 0.34, 0.52, 0, 0.23, 0.22] },
  flush: { tc: 0.05, tf: 0.2, tr: 0.62, cock: [-3.0, 0.1, -0.2, -2.4, -0.2, -0.2, 0, 0, -0.1], hit: [-0.62, 0.0, 0.05, -1.2, -0.6, 0.45, 0, 0.2, 0.2], thru: [-0.5, 0.0, 0.1, -1.4, -0.8, 0.55, 0, 0.25, 0.25] },
  thrust: { tc: 0.04, tf: 0.11, tr: 0.46, cock: [-1.1, 0.2, 0.1, N27a, 0, -0.05, -0.3, 0, 0], hit: [-1.6, 0.0, -0.05, -0.45, -0.25, 0.16, 0.38, 0.03, 0], thru: [-0.9, 0.18, 0.25, -0.65, -0.35, -0.2, -0.22, 0.07, -0.06] },
  flash: { tc: 0.05, tf: 0.22, tr: 0.72, cock: [-1.6, 0.2, -1.2, N27a, 0, 0, 0, 0, 0], hit: [-2.25, 0.25, -0.7, -2.55, -0.25, -0.07, 0.16, 0, -0.12], thru: [-2.25, 0.25, -0.7, -2.55, -0.25, -0.07, 0.16, 0, -0.12] },
  throw: { tc: 0.03, tf: 0.17, tr: 0.42, cock: [-3.05, 0.3, 0.0, -1.0, -0.5, -0.2, -0.6, 0, -0.05], hit: [-2.3, 0.15, -0.5, -0.65, -0.4, 0.15, 0.26, 0.02, 0], thru: [-0.6, -0.15, 0.2, -0.25, -0.32, 0.3, 0.55, 0.07, 0.1] },
  toss: { tc: 0.03, tf: 0.09, tr: 0.2, cock: [-0.5, -0.1, 0.5, -0.5, 0.34, 0, 0, 0, 0], hit: [-1.1, -0.06, 1.1, -1.1, 0.36, 0.06, 0.08, 0.02, 0], thru: [-0.95, -0.06, 0.95, -0.95, 0.36, 0.04, 0.05, 0.01, 0] },
};
function atkType27anim(k, combo, n) {
  if (k === 'wrench') return 'chop';
  if (k === 'plunger') return combo === 3 ? 'flush' : combo === 2 ? 'slashB' : 'slashF';
  if (k === 'skillet') return n % 2 ? 'slashB' : 'slashF';
  if (k === 'snake') return 'thrust';
  if (k === 'selfie') return 'flash';
  if (k === 'cooler') return 'toss';
  if (k === 'zucchini' || k === 'slushie') return 'throw';
  return 'slashF';
}
// channel i of the pose for a swing at time e (seconds), starting from the hold value h
function atkCh27anim(A, i, e, h) {
  const c = A.cock[i], hi = A.hit[i], th = A.thru[i];
  if (hi !== hi) return h; // NaN: this limb keeps what it had
  if (e < A.tc) { const u = e / A.tc, cc = c !== c ? (h + hi) / 2 : c, a = 1 - u; return a * a * h + 2 * a * u * cc + u * u * hi; } // quadratic smear through the cock pose
  if (e < A.tf) { const u = (e - A.tc) / (A.tf - A.tc), q = 1 - (1 - u) * (1 - u); return hi + (th - hi) * q; }
  if (e < A.tr) { const u = ease27anim((e - A.tf) / (A.tr - A.tf)); return th + (h - th) * u; }
  return h;
}

// ---------- gait: legs, hips and arm swing for a body moving at v (m/s) ----------
// The shoe is an ellipsoid ahead of the leg line, so the leg length to the lowest point of the sole changes with the swing angle.
// The leg is one rigid piece with the shoe ahead of it, so how far the sole reaches below the hip depends on the swing angle.
// The outline of each rig's own leg meshes is measured once (convex hull in the leg's y/z plane) and used for that.
let HULL27anim = null;
function hull27anim(leg, skip, minY) {
  const pts = [], v = new THREE.Vector3(), inv = new THREE.Matrix4(); leg.updateMatrixWorld(true); inv.copy(leg.matrixWorld).invert();
  leg.traverse(o => { if (!o.isMesh || !o.geometry || !o.geometry.attributes.position) return; for (let q = o; q && q !== leg; q = q.parent) if (q === skip) return; const pa = o.geometry.attributes.position, step = Math.max(1, Math.floor(pa.count / 400));
    for (let i = 0; i < pa.count; i += step) { v.fromBufferAttribute(pa, i).applyMatrix4(o.matrixWorld).applyMatrix4(inv); if (v.y < (minY === undefined ? -0.3 : minY)) pts.push([v.z, v.y]); } });
  if (pts.length < 3) return null;
  pts.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo = [], up = [];
  for (const p of pts) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
  for (let i = pts.length - 1; i >= 0; i--) { const p = pts[i]; while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); }
  const h = lo.concat(up); const out = new Float32Array(h.length * 2); for (let i = 0; i < h.length; i++) { out[i * 2] = h[i][1]; out[i * 2 + 1] = h[i][0]; }
  return out; // y, z pairs
}
function legLen27anim(th, s) {
  const c = Math.cos(th), n = Math.sin(th), H = HULL27anim;
  if (!H) return 0.95 * s * c + 0.09 * n + Math.sqrt(0.0185 * s * s * c * c + 0.0949 * n * n);
  let m = 1e9; for (let i = 0; i < H.length; i += 2) { const y = H[i] * s * c - H[i + 1] * n; if (y < m) m = y; }
  return -m;
}
let RZ27anim = 0; function reach27anim(H, th) { let m = 1e9; const c = Math.cos(th), n = Math.sin(th); for (let i = 0; i < H.length; i += 2) { const y = H[i] * c - H[i + 1] * n; if (y < m) { m = y; RZ27anim = H[i] * n + H[i + 1] * c; } } return -m; }
// a star's own long prop on an arm (Will's stick, Erin's rake) must not dig into the ground when the arm swings: scale the swing back
function armClear27anim(r, G, Z, rootY, K) {
  if (G.armH === undefined) { try { const skip = typeof W7 !== 'undefined' ? W7.mesh : null; G.armH = [hull27anim(r.armL, skip, 0.5), hull27anim(r.armR, skip, 0.5)]; G.armY = ((r.torso ? r.torso.position.y : 0) + r.armR.position.y); } catch (e) { G.armH = [null, null]; err27anim(e); } }
  for (let i = 0; i < 2; i++) {
    const H = G.armH[i]; if (!H) continue; const ax = i ? Z.aRx : Z.aLx, rest = 0.04;
    const jy = 0.075 + Z.hipY + G.armY * Math.cos(Z.tX), deep = Math.max(0, reach27anim(H, rest) - (1.075 + G.armY)); // never deeper than the prop already rests standing still
    const now = reach27anim(H, ax + Z.tX); if (now < jy - 0.03 / K - 0.35) continue; // nowhere near the ground
    const ry = r.root.rotation.y, side = (i ? 1 : -1) * 0.64 * K, fz = RZ27anim * K; // armR sits at +x // the ground under the prop's end, curbs included
    const gx = P.x + Math.cos(ry) * side, gz = P.z - Math.sin(ry) * side, sr = Math.sin(ry), cr = Math.cos(ry);
    let gm = -1e9; for (let q = -1; q <= 1; q++) { const o = fz + q * 0.38; gm = Math.max(gm, groundH27anim(gx + sr * o, gz + cr * o)); } // the twist swings the end about, so look a little around it
    const dgt = (gm - rootY) / K;
    const lim = jy - 0.03 / K - Math.max(0, dgt) + deep;
    if (now <= lim) continue;
    let na = ax; for (let k = 1; k <= 24; k++) { const d = k * 0.05; if (reach27anim(H, ax - d + Z.tX) <= lim) { na = ax - d; break; } if (reach27anim(H, ax + d + Z.tX) <= lim) { na = ax + d; break; } } // nearest angle that clears
    if (i) Z.aRx = na; else Z.aLx = na; M27anim.armClear++;
  }
}
// keep the middle of the sole (under the ankle) where the gait wants it; zc is its forward offset from the hip in rig units
function legAng27anim(zc, s) { s = s || 1; const y = 1.09 * s, r = Math.sqrt(y * y + 0.01); return Math.atan2(0.1, y) - Math.asin(clamp((zc + 0.1) / r, -0.97, 0.97)); }
function gaitLegs27anim(Z, G, v, dt, K, adv) {
  const wm = sm27anim(0.2, 1.1, v), runK = sm27anim(6.2, 10.5, v), Xr = Math.min(0.42, 0.24 + v * 0.025) / K;
  const beta = 0.62 - 0.26 * sm27anim(2.5, 10, v);
  if (adv && v > 0.05) G.phi = (G.phi + beta * v / (2 * Xr * K) * dt) % 1;
  const lift = (0.1 + 0.1 * runK) * wm; G.beta = beta; G.Xr = Xr; G.wm = wm; G.runK = runK;
  for (let i = 0; i < 2; i++) {
    const p = (G.phi + i * 0.5) % 1; let zc, s = 1, st;
    if (p < beta) { st = 1; const u = p / beta; zc = Xr * (1 - 2 * u); s = 1 - 0.07 * runK * wm * Math.sin(Math.PI * u); } // a run "gives" a little at mid-stance
    else { st = 0; const u = (p - beta) / (1 - beta), e = u * u * (3 - 2 * u); zc = -Xr + 2 * Xr * e; s = 1 - lift * Math.sin(Math.PI * u); if (i === 0) G.uL = u; else G.uR = u; }
    zc *= wm;
    if (st) { if (i === 0) G.uL = -1; else G.uR = -1; }
    if (i === 0) { Z.lLs = s; Z.stL = st; G.zcL = zc; } else { Z.lRs = s; Z.stR = st; G.zcR = zc; }
  }
  // the hips twist with the stride and carry the hip joints forward and back; aim each foot net of that so the planted one stays put
  let tw = legAng27anim(G.zcL, Z.lLs) - legAng27anim(G.zcR, Z.lRs);
  for (let k = 0; k < 2; k++) {
    const a = tw * 0.17, d = 0.26 * Math.sin(a);
    Z.lLx = legAng27anim(G.zcL - d, Z.lLs); Z.lRx = legAng27anim(G.zcR + d, Z.lRs); // legL sits at -x tw = Z.lLx - Z.lRx;
  }
  if (wm < 0.5) { Z.stL = 1; Z.stR = 1; } // nearly standing: both feet carry
  { // and keep each foot in its own lane: the twisted hips would swing the feet sideways
    const a = tw * 0.17, sa = Math.sin(a), ca = Math.cos(a), d = 0.26 * sa;
    const zl = G.zcL - d, zr = G.zcR + d;
    Z.lLz = Math.asin(clamp(((-0.26 - zl * sa) / ca + 0.26) / 1.09, -0.5, 0.5));
    Z.lRz = Math.asin(clamp(((0.26 - zr * sa) / ca - 0.26) / 1.09, -0.5, 0.5));
  }
  const ka = 0.72 + 0.6 * runK, bias = -0.08 - 0.32 * runK, zo = 0.05 + 0.17 * runK;
  Z.aLx = -Z.lLx * ka + bias * wm + 0.04 * (1 - wm); Z.aRx = -Z.lRx * ka + bias * wm + 0.04 * (1 - wm);
  Z.aLz = -0.06 - zo * wm; Z.aRz = 0.06 + zo * wm;
  tw = Z.lLx - Z.lRx; Z.hipRY = tw * 0.17; Z.tY = -tw * 0.3;
  Z.tX = wm * (0.05 + 0.18 * runK); Z.hY = -(Z.hipRY + Z.tY) * 0.75;
  return wm;
}
// hips ride the stance leg; in the flight phase of a run they arc up between footfalls
function gaitHips27anim(Z, G) {
  let hip = -1e9;
  if (Z.stL) hip = Math.max(hip, legLen27anim(Z.lLx, Z.lLs) - FOFF27anim + Z.dgL);
  if (Z.stR) hip = Math.max(hip, legLen27anim(Z.lRx, Z.lRs) - FOFF27anim + Z.dgR);
  if (hip < -1e8) { const beta = G.beta || 0.5, p = G.phi % 0.5, w = clamp((p - beta) / Math.max(0.05, 0.5 - beta), 0, 1);
    hip = Math.max(legLen27anim(Z.lLx, Z.lLs) - FOFF27anim + Z.dgL, legLen27anim(Z.lRx, Z.lRs) - FOFF27anim + Z.dgR) + 0.1 * G.runK * Math.sin(Math.PI * w); }
  Z.hipY = hip;
  // the swinging foot clears the ground (a rigid leg swung back reaches lower than it does under the hip)
  if (G.wm > 0.3) for (let i = 0; i < 2; i++) {
    const u = i ? G.uR : G.uL; if (!(u >= 0) || (i ? Z.stR : Z.stL)) continue;
    const th = i ? Z.lRx : Z.lLx, sc = i ? Z.lRs : Z.lLs, dg = i ? Z.dgR : Z.dgL, l1 = legLen27anim(th, 1);
    const need = (hip + FOFF27anim - dg - 0.07 * Math.sin(Math.PI * Math.min(1, u * 1.6)) * G.wm) / Math.max(0.3, l1);
    if (need < sc) { if (i) Z.lRs = Math.max(0.6, need); else Z.lLs = Math.max(0.6, need); }
  }
}
function gait27anim(Z, G, v, dt, K, adv) { const wm = gaitLegs27anim(Z, G, v, dt, K, adv); gaitHips27anim(Z, G); return wm; }
// keep every grounded foot on (not in) the ground: a leg that would sink splays out
function noSink27anim(Z) {
  for (let i = 0; i < 2; i++) {
    const lx = i ? Z.lRx : Z.lLx, lz = i ? Z.lRz : Z.lLz, s = i ? Z.lRs : Z.lLs, dg = i ? Z.dgR : Z.dgL;
    const len = legLen27anim(lx, s), foot = Z.hipY + FOFF27anim - len * Math.cos(lz) - dg;
    if (foot < -0.006 && len > 0.2) {
      if (-foot > M27anim.maxSink) M27anim.maxSink = -foot;
      const cz = clamp((Z.hipY + FOFF27anim - dg) / len, 0.55, 1), a = Math.acos(cz), out = i ? 1 : -1; // legL splays to -x, legR to +x
      const nz = Math.abs(lz) > a ? lz : out * a; if (i) Z.lRz = nz; else Z.lLz = nz; M27anim.sinkFix++;
      if (cz <= 0.55) { const need = len * 0.55 - FOFF27anim + dg; if (Z.hipY < need) Z.hipY = need; } // too deep to splay: lift the hips instead
    }
  }
}

// ---------- on foot ----------
function footPose27anim(dt, t) {
  const r = P.rig; if (!r || r.kind !== 'human' || !P.onFoot || !(dt > 0)) return;
  const t0 = now27anim(), G = g27anim(r), Z = PZ27anim; M27anim.foot++;
  if (!A27anim && r.s27anim !== undefined && r.root.scale.x !== r.s27anim) r.root.scale.setScalar(r.s27anim);
  if (!A27anim) tool27anim(r, true);
  if (G.hull === undefined) { try { G.hull = hull27anim(r.legL); } catch (e) { G.hull = null; err27anim(e); } } HULL27anim = G.hull;
  const K = (r.sc23 || 0.66) * (r.root.scale.x || 1);
  // motion, measured from where the player actually went (walls stop the legs too)
  let dx = P.x - G.px, dz = P.z - G.pz; G.px = P.x; G.pz = P.z;
  if (dx * dx + dz * dz > 9) { dx = dz = 0; G.v = 0; M27anim.teleports++; }
  const vRaw = Math.min(16, Math.hypot(dx, dz) / dt);
  G.v += (vRaw - G.v) * Math.min(1, dt * 14); const v = G.v < 0.04 ? 0 : G.v;
  const ac = clamp((v - G.vPrev) / dt, -80, 80); G.vPrev = v; G.acc += (ac - G.acc) * Math.min(1, dt * 7);
  if (v > G.peakV) G.peakV = v; else G.peakV = Math.max(v, G.peakV - dt * 12);
  const dyaw = angWrap(P.yaw - G.pyaw); G.pyaw = P.yaw;
  G.bank += (clamp(-dyaw / dt * v * 0.011, -0.24, 0.24) - G.bank) * Math.min(1, dt * 8);
  const grounded = P.ground !== false;
  // takeoff, double jump, landing
  if (!grounded && G.ground) { G.airT = 0; G.airW = 0; G.lead = 1 - G.lead; M27anim.jumps++; }
  if (P.jumps === 2 && G.prevJumps < 2 && !grounded) { G.flipT = 0; M27anim.flips++; }
  if (grounded && !G.ground && G.airT > 0.12) { G.landT = 0; G.landStr = clamp(-G.prevVy / 14, 0.3, 1.1) * (1 - 0.45 * sm27anim(3, 9, v)); M27anim.lands++; G.flipT = -1; }
  G.ground = grounded; G.prevJumps = P.jumps || 0; G.prevVy = P.vy || 0;
  if (!grounded) G.airT += dt;
  // ground under the root and each foot
  const ry = r.root.rotation.y, fx = Math.sin(ry), fz = Math.cos(ry), sx = Math.cos(ry), sz = -Math.sin(ry);
  let rootY = P.y; if (grounded && typeof walkH23 === 'function') { const w = walkH23(P.x, P.z); if (w > rootY) rootY = w; }
  resetPZ27anim(Z);
  // legs first, then the ground under each ankle, then the hips that keep the stance foot on it
  const wm = gaitLegs27anim(Z, G, grounded ? v : 0, dt, K, grounded);
  if (grounded) {
    const hx = 0.26 * K, zl = G.zcL * K, zr = G.zcR * K;
    // the whole sole, heel to toe, stays on the ground: at a curb edge the heel or the toe can be over the other height.
    // The shoe runs from 0.2 behind the ankle to 0.4 ahead (rig units) and tips with the leg (toe up on a leg reaching
    // forward), so each point needs the foot lifted by its own ground less its own tip; flat ground still gives 0.
    const soleDg = (z0, side, th) => { const sn = Math.sin(th), cs = Math.cos(th); let m = -1e9, f = -1e9;
      for (const o of [-0.2, -0.1, 0, 0.1, 0.2, 0.3, 0.4]) { const zz = z0 + o * cs * K, tip = o * sn;
        m = Math.max(m, (groundH27anim(P.x + fx * zz + side * sx * hx, P.z + fz * zz + side * sz * hx) - rootY) / K + tip); f = Math.max(f, tip); }
      return m - f; };
    Z.dgL = soleDg(zl, -1, Z.lLx); // legL sits at the rig's -x, which is -(sx, sz) in the world
    Z.dgR = soleDg(zr, 1, Z.lRx);
    if (Math.abs(Z.dgL) > 1.5) Z.dgL = 0; if (Math.abs(Z.dgR) > 1.5) Z.dgR = 0;
  }
  gaitHips27anim(Z, G);
  if (grounded && v > 0.3) M27anim.gaitFrames++;
  const runK = sm27anim(6.2, 10.5, v), wi = grounded ? 1 - wm : 0;
  // lean: speed, acceleration (start forward, stop back), slope
  let slope = 0; if (grounded && typeof gGrad21 === 'function' && v > 0.3) { const gr = gGrad21(P.x, P.z); slope = clamp(gr[0] * fx + gr[1] * fz, -0.35, 0.35); }
  Z.tX += clamp(G.acc * 0.011, -0.2, 0.14) * (grounded ? 1 : 0) + slope * 0.55 * wm;
  Z.bank = G.bank * (grounded ? 1 : 0.4);
  // stop settle: a little dip and arm swing after a fast stop
  if (v < 0.5 && G.peakV > 5 && G.settle < 0 && grounded) { G.settle = 0; G.peakV = 0; }
  if (G.settle >= 0) { G.settle += dt; const k = G.settle / 0.38; if (k >= 1) G.settle = -1; else { const s = Math.sin(Math.PI * k) * (1 - k); Z.hipY -= 0.07 * s; Z.tX += 0.16 * s; Z.aLx -= 0.5 * s; Z.aRx -= 0.5 * s; Z.hX -= 0.08 * s; } }
  // idle: breathing, weight shift, glances, fidgets
  const tool = typeof w7 === 'function' ? w7().cur : 'fists', hasTool = tool !== 'fists' && typeof W7 !== 'undefined' && W7.mesh && W7.mesh.parent === r.armR;
  const busy = (typeof W7 !== 'undefined' && (W7.atkT > 0 || W7.spin > 0 || W7.spray)) || P.kickT > 0 || !grounded || r.act;
  if (wi > 0.01) {
    M27anim.idleFrames++;
    const br = Math.sin(t * 2.1 + G.seed);
    if ((G.shiftT -= dt) < 0) { G.shiftT = 3.5 + Math.random() * 3.5; G.shiftTgt = G.shiftTgt ? 0 : (Math.random() < 0.5 ? -1 : 1); }
    G.shift += (G.shiftTgt - G.shift) * Math.min(1, dt * 1.6);
    const s = G.shift * wi, d = 0.07 * s;
    Z.hipX = d; Z.hipRZ = -0.035 * s; Z.tZ += 0.06 * s; const lz = -Math.asin(d / LR27anim) + 0.035 * s; Z.lLz += lz; Z.lRz += lz;
    Z.tX += br * 0.018 * wi; Z.hipY += br * 0.006 * wi; Z.aLz -= br * 0.02 * wi; Z.aRz += br * 0.02 * wi; Z.hX -= br * 0.012 * wi;
    Z.hY += Math.sin(t * 0.37 + G.seed) * 0.12 * wi; Z.hZ += -0.03 * s;
    if (!busy && v < 0.2) G.idleT += dt; else G.idleT = 0;
  } else G.idleT = 0;
  // fidgets
  if (G.fid && (busy || v > 0.4)) G.fid = null;
  if (!G.fid && G.idleT > 2.5 && (G.fidT -= dt) < 0) {
    const st = star27anim(); const L = hasTool ? ['look', 'tap', 'tool'] : ['look', 'stretch', 'scratch', 'watch', 'tap'];
    if (!hasTool) { if (st === 'zeke') L.push('type', 'type'); else if (st === 'will') L.push('selfie', 'selfie'); else if (st === 'erin') L.push('brow', 'lean'); }
    G.fid = pick(L); G.fidE = 0; G.fidDur = G.fid === 'look' ? 2.4 : G.fid === 'tap' ? 2.2 : 1.8; G.fidT = 4 + Math.random() * 5; M27anim.fidgets++;
  }
  if (G.fid) {
    G.fidE += dt; const u = G.fidE / G.fidDur, f = sm27anim(0, 0.16, u) * (1 - sm27anim(0.8, 1, u)) * wi, q = t * 10;
    switch (G.fid) {
      case 'look': { const a = u < 0.5 ? 0.7 : -0.7; Z.hY += a * f; Z.tY += a * 0.25 * f; break; }
      case 'stretch': Z.aLx += (-2.95 - Z.aLx) * f; Z.aRx += (-2.95 - Z.aRx) * f; Z.aLz += (-0.12 - Z.aLz) * f; Z.aRz += (0.12 - Z.aRz) * f; Z.tX -= 0.18 * f; Z.hX -= 0.22 * f; Z.hipY += 0.03 * f; break;
      case 'scratch': Z.aRx += (-2.75 - Z.aRx) * f; Z.aRz += (-0.55 + Math.sin(q * 1.4) * 0.08 - Z.aRz) * f; Z.hZ += 0.12 * f; Z.hX += 0.06 * f; break;
      case 'watch': Z.aLx += (-1.45 - Z.aLx) * f; Z.aLz += (0.55 - Z.aLz) * f; Z.hX += 0.38 * f; Z.hY += 0.32 * f; break;
      case 'tap': Z.lRx += (-0.16 - Math.abs(Math.sin(q * 0.6)) * 0.08 - Z.lRx) * f; Z.stR = f > 0.5 ? 0 : Z.stR; Z.aLz += (-0.25 - Z.aLz) * f * 0.6; Z.hY -= 0.15 * f; break;
      case 'tool': Z.hX += 0.25 * f; Z.hY -= 0.3 * f; Z.toolZ = Math.sin(q * 0.5) * 0.3 * f; break;
      case 'type': Z.aLx += (-0.95 - Z.aLx) * f; Z.aLz += (0.3 - Z.aLz) * f; Z.aRx += (-1.0 + Math.sin(q * 2.2) * 0.07 - Z.aRx) * f; Z.aRz += (-0.45 - Z.aRz) * f; Z.hX += 0.42 * f; break;
      case 'selfie': Z.aRx += (-2.5 - Z.aRx) * f; Z.aRz += (0.35 - Z.aRz) * f; Z.aLx += (-2.6 - Z.aLx) * f; Z.aLz += (-0.2 - Z.aLz) * f; Z.hZ += 0.22 * f; Z.hY -= 0.25 * f; Z.tZ -= 0.06 * f; break;
      case 'brow': Z.aLx += (-2.6 - Z.aLx) * f; Z.aLz += (0.42 - Z.aLz) * f; Z.hX -= 0.15 * f; Z.tX -= 0.05 * f; break;
      case 'lean': Z.aRx += (-0.5 - Z.aRx) * f; Z.aRz += (0.18 - Z.aRz) * f; Z.tZ -= 0.08 * f; Z.hipX += 0.04 * f; Z.hZ -= 0.08 * f; break;
    }
    if (u >= 1) G.fid = null;
  }
  // tool hold (with a smaller swing on the arm that holds it)
  let H = null;
  if (hasTool) { H = HOLD27anim[tool];
    if (H) { const sw = 0.22; Z.aRx = H[0] + (Z.aRx - 0.04) * sw; Z.aRz = H[1]; Z.toolX = H[2];
      if (H[3] === H[3]) { Z.aLx = H[3] + (Z.aLx - 0.04) * sw; Z.aLz = H[4]; } Z.toolZ += H[5]; } }
  // swings (start detected from weapons7's attack timer)
  if (typeof W7 !== 'undefined') {
    if (W7.atkT > G.prevAtk + 1e-4 && tool !== 'fists' && (tool !== 'rake' && tool !== 'jet')) { G.atkE = 0; G.swingN++; G.atkType = atkType27anim(tool, W7.combo, G.swingN); M27anim.swings++; M27anim.last = G.atkType; }
    G.prevAtk = W7.atkT;
    if (G.atkE >= 0) {
      const A = ATK27anim[G.atkType]; G.atkE += dt;
      if (!A || G.atkE >= A.tr || !hasTool) G.atkE = -1;
      else { const e = G.atkE, h0 = H || HOLD27anim.plunger;
        Z.aRx = atkCh27anim(A, 0, e, Z.aRx); Z.aRz = atkCh27anim(A, 1, e, Z.aRz); Z.toolX = atkCh27anim(A, 2, e, Z.toolX);
        Z.aLx = atkCh27anim(A, 3, e, Z.aLx); Z.aLz = atkCh27anim(A, 4, e, Z.aLz);
        Z.tX += atkCh27anim(A, 5, e, 0); Z.tY += atkCh27anim(A, 6, e, 0); Z.hipY -= atkCh27anim(A, 7, e, 0); Z.hX += atkCh27anim(A, 8, e, 0) - atkCh27anim(A, 5, e, 0) * 0.4;
        if (G.atkType === 'flash') Z.hZ += 0.2 * sm27anim(0, A.tc, e) * (1 - sm27anim(A.tf, A.tr, e));
        void h0; }
    }
    // rake: a full sweep, arms out, the rake carried round at arm's length
    G.spinW += ((W7.spin > 0 ? 1 : 0) - G.spinW) * Math.min(1, dt * (W7.spin > 0 ? 30 : 10));
    if (W7.spin > 0 && G.spinOn !== true) M27anim.spins++; G.spinOn = W7.spin > 0;
    if (G.spinW > 0.01 && hasTool) { const f = G.spinW;
      Z.aRx += (-0.35 - Z.aRx) * f; Z.aRz += (1.42 - Z.aRz) * f; Z.toolX += (-0.05 - Z.toolX) * f; Z.aLx += (-0.3 - Z.aLx) * f; Z.aLz += (-1.2 - Z.aLz) * f;
      Z.tX += 0.16 * f; Z.tZ -= 0.1 * f; Z.hipY -= 0.1 * f; Z.hX += 0.06 * f; }
    // hydro jet: braced two-hand aim, a little recoil buzz
    G.sprayW += ((W7.spray ? 1 : 0) - G.sprayW) * Math.min(1, dt * 14);
    if (G.sprayW > 0.01 && hasTool) { const f = G.sprayW, j = Math.sin(t * 61) * 0.025 * f; if (W7.spray) M27anim.sprayFrames++;
      Z.aRx += (-1.48 + j - Z.aRx) * f; Z.aRz += (-0.04 - Z.aRz) * f; Z.toolX += (-0.08 - Z.toolX) * f; Z.aLx += (-1.36 + j - Z.aLx) * f; Z.aLz += (0.44 - Z.aLz) * f;
      Z.tX -= (0.08 + Math.abs(j)) * f; Z.hipY -= 0.05 * f; Z.lLz -= 0.06 * f; Z.lRz += 0.06 * f; }
  }
  // kick (feet): contact on the frame it lands in code, a short hold, then the leg comes back
  if (P.kickT > G.prevKick + 1e-4) { G.kickE = 0; M27anim.kicks++; } G.prevKick = P.kickT || 0;
  if (G.kickE >= 0) { G.kickE += dt; const e = G.kickE;
    if (e > 0.36) G.kickE = -1;
    else { const kw = e < 0.035 ? e / 0.035 : e < 0.11 ? 1 : 1 - ease27anim((e - 0.11) / 0.25);
      Z.lRx += (-1.55 - Z.lRx) * kw; Z.lRs += (1 - Z.lRs) * kw; Z.lRz *= 1 - kw; Z.stR = kw > 0.3 ? 0 : Z.stR;
      Z.lLx += (0.16 - Z.lLx) * kw; Z.lLs += (1 - Z.lLs) * kw; Z.stL = 1;
      Z.tX += (-0.3 - Z.tX) * kw; Z.aLx += (-0.45 - Z.aLx) * kw; Z.aLz += (-0.95 - Z.aLz) * kw;
      if (!hasTool) { Z.aRx += (0.35 - Z.aRx) * kw; Z.aRz += (0.8 - Z.aRz) * kw; }
      if (grounded) Z.hipY = Math.max(Z.hipY * (1 - kw), legLen27anim(Z.lLx, Z.lLs) - FOFF27anim + Z.dgL + 0.02 * kw); Z.hX += 0.12 * kw; }
  }
  // in the air: tuck on the way up, reach for the ground on the way down; the second jump is a front flip
  if (!grounded) {
    G.airW = Math.min(1, G.airW + dt / 0.08); const a = G.airW, f = sm27anim(3, -7, P.vy || 0), ld = G.lead;
    const fL = ld ? 0 : 1, tuck = lerp(-0.85, -0.22, f), back = lerp(0.35, 0.12, f), stuck = lerp(0.84, 1, f);
    const tl = fL ? tuck : back, tr = fL ? back : tuck;
    Z.lLx += (tl - Z.lLx) * a; Z.lRx += (tr - Z.lRx) * a; Z.lLs += ((fL ? stuck : 0.92) - Z.lLs) * a; Z.lRs += ((fL ? 0.92 : stuck) - Z.lRs) * a;
    if (!hasTool && !(G.atkE >= 0)) { Z.aLx += (lerp(-2.2, -0.7, f) - Z.aLx) * a; Z.aRx += (lerp(-1.9, -0.6, f) - Z.aRx) * a; Z.aLz += (lerp(-0.35, -1.05, f) - Z.aLz) * a; Z.aRz += (lerp(0.35, 1.05, f) - Z.aRz) * a; }
    else { Z.aLz += (-0.7 * f - Z.aLz) * a * (H && H[3] === H[3] ? 0 : 1); }
    Z.tX += (lerp(0.12, -0.05, f) - Z.tX) * a; Z.hipY = 1; Z.hX += 0.1 * (1 - f) * a;
    if (G.flipT >= 0) { G.flipT += dt; const u = G.flipT / 0.46;
      if (u >= 1) G.flipT = -1;
      else { const tu = Math.sin(Math.PI * u); Z.hipRX = Math.PI * 2 * ease27anim(u); Z.lLx += (-1.5 - Z.lLx) * tu; Z.lRx += (-1.5 - Z.lRx) * tu; Z.lLs += (0.8 - Z.lLs) * tu; Z.lRs += (0.8 - Z.lRs) * tu;
        if (!hasTool) { Z.aLx += (-1.7 - Z.aLx) * tu; Z.aRx += (-1.7 - Z.aRx) * tu; Z.aLz += (-0.2 - Z.aLz) * tu; Z.aRz += (0.2 - Z.aRz) * tu; } Z.hX += 0.3 * tu; } }
    Z.dgL = Z.dgR = 0;
  }
  // landing: squash, crouch (the legs splay to keep the feet on the ground), arms swing forward
  if (G.landT >= 0) { G.landT += dt; const k = G.landT / 0.27;
    if (k >= 1) G.landT = -1;
    else { const d = G.landStr * Math.sin(Math.PI * Math.pow(k, 0.55)); Z.hipY -= 0.22 * d; Z.tX += 0.28 * d; Z.hX -= 0.18 * d; Z.sqY = 1 - 0.09 * d;
      if (!hasTool) { Z.aLx -= 0.7 * d; Z.aRx -= 0.7 * d; Z.aLz -= 0.35 * d; Z.aRz += 0.35 * d; } } }
  // an act from rigAct (shrug, wave, stretch, talk...) keeps the arms and head animRig gave it
  if (r.act && !(G.atkE >= 0) && G.kickE < 0 && grounded && !(W7 && (W7.spin > 0 || W7.spray))) {
    Z.aLx = r.armL.rotation.x; Z.aLz = r.armL.rotation.z; Z.aRx = r.armR.rotation.x; Z.aRz = r.armR.rotation.z; Z.hX = r.head.rotation.x; Z.hY = r.head.rotation.y; Z.hZ = r.head.rotation.z;
    if (r.act === 'stretch' || r.act === 'facepalm' || r.act === 'laugh' || r.act === 'angry') Z.tX = r.torso.rotation.x;
  }
  if (grounded) armClear27anim(r, G, Z, rootY, K);
  if (grounded) noSink27anim(Z);
  r.root.position.y = rootY; r.root.rotation.x = 0; r.root.rotation.z = 0;
  applyPZ27anim(r, Z);
  const ms = now27anim() - t0; M27anim.ms += (ms - M27anim.ms) * 0.05; if (ms > M27anim.msMax) M27anim.msMax = ms;
}

// ---------- cars: walk to the door, open, step in, sit, close (and the reverse) ----------
// default seats (car-local, y = seat surface) and half widths when r27_cars gives none
const SEATDEF27anim = { hatch: [0.45, 0.72, -0.4, 1.05], traffic: [0.45, 0.72, -0.4, 1.05], cruiser: [0.45, 0.72, -0.4, 1.05], van: [0.5, 1.1, 1.5, 1.15], yukon: [0.5, 1.05, 0.5, 1.15], tow: [0.5, 1.05, 1.15, 1.15], kart: [0, 0.62, -0.2, 0.9], float: [0.55, 1.6, 1.2, 1.3] };
let A27anim = null;
const V27anim = new THREE.Vector3(), V27animB = new THREE.Vector3(), Q27anim = new THREE.Quaternion(), Q27animB = new THREE.Quaternion(), Y27anim = new THREE.Vector3(0, 1, 0);
function carInfo27anim(c) {
  const m = c.mesh, ud = m.userData, d27 = ud.door27, s27 = ud.seat27;
  if (ud.a27anim && ud.a27anim.d === d27 && ud.a27anim.s === s27) return ud.a27anim;
  const type = (VEH[c.type] && VEH[c.type].mesh) || c.type, D = SEATDEF27anim[type] || SEATDEF27anim.hatch;
  const I = { d: d27, s: s27, type, hw: D[3], seat: [D[0], D[1], D[2]], side: 1, door: null, hz: D[2] + 0.75, sign: -1, max: 1.12, showSeat: false, open: type === 'kart' || type === 'float' };
  if (s27 && isFinite(s27.x) && isFinite(s27.y) && isFinite(s27.z)) I.seat = [s27.x, s27.y, s27.z];
  I.side = I.seat[0] < -0.05 ? -1 : 1;
  if (d27 && d27.pivot && d27.pivot.isObject3D) {
    try {
      const pv = d27.pivot; m.updateMatrixWorld(true); pv.getWorldPosition(V27anim); m.worldToLocal(V27anim);
      I.door = d27; I.side = Math.abs(V27anim.x) > 0.2 ? Math.sign(V27anim.x) : (d27.side === 'R' ? -1 : 1); I.hz = V27anim.z; I.hw = Math.max(I.hw * 0.8, Math.abs(V27anim.x));
      if (pv.userData.base27anim === undefined) pv.userData.base27anim = pv.rotation.y;
      // which way is "open": try both, keep the one that swings the door's far edge outwards
      const leafX = sgn => { pv.rotation.y = pv.userData.base27anim + sgn * 0.6; pv.updateMatrixWorld(true); let sx = 0, n = 0; pv.traverse(o => { if (o.isMesh && o.geometry) { if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere(); V27animB.copy(o.geometry.boundingSphere.center).applyMatrix4(o.matrixWorld); m.worldToLocal(V27animB); sx += V27animB.x; n++; } }); return n ? sx / n : 0; };
      if (d27.dir === 1 || d27.dir === -1) I.sign = d27.dir; // the cars file says which way opens
      else { const a = leafX(1), b = leafX(-1); I.sign = (a - b) * I.side > 0 ? 1 : -1; }
      if (typeof d27.max === 'number' && d27.max > 0.3 && d27.max < 1.8) I.max = d27.max;
      pv.rotation.y = pv.userData.base27anim; pv.updateMatrixWorld(true);
    } catch (e) { err27anim(e); I.door = null; }
  }
  I.showSeat = !!s27 && (I.open || ud.glass27 === true || ud.seatVisible27 === true || glassy27anim(m));
  ud.a27anim = I; return I;
}
// a see-through cabin (the cars agent may make glass): a transparent, cabin-sized part around the seat height
function glassy27anim(m) {
  let ok = false; try { m.updateMatrixWorld(true); m.traverse(o => { if (ok || !o.isMesh || !o.material || Array.isArray(o.material)) return; const mt = o.material; if (!mt.transparent || !(mt.opacity > 0.05 && mt.opacity < 0.85) || mt.blending === THREE.AdditiveBlending) return;
    if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere(); const bs = o.geometry.boundingSphere; V27animB.copy(bs.center).applyMatrix4(o.matrixWorld); m.worldToLocal(V27animB);
    const rad = bs.radius * o.scale.x; if (V27animB.y > 1.1 && V27animB.y < 3.2 && Math.abs(V27animB.x) < 1.5 && Math.abs(V27animB.z) < 3 && rad < 2.6) ok = true; }); } catch (e) { err27anim(e); }
  return ok;
}
function setDoor27anim(I, k) { if (!I.door) return; const pv = I.door.pivot; if (!pv) return; k = clamp(k, 0, 1); I.door.open = k; pv.rotation.y = (pv.userData.base27anim || 0) + I.sign * I.max * k; }
// car-local point -> world (yaw only; the seated pose also follows the body's bounce, roll and pitch)
function cw27anim(c, lx, lz, out) { const s = Math.sin(c.yaw), co = Math.cos(c.yaw); out.x = c.x + lx * co + lz * s; out.z = c.z - lx * s + lz * co; return out; }
const W27anim = { x: 0, z: 0 }, W27animB = { x: 0, z: 0 };
function blockedPt27anim(x, z, pad) { try { if (typeof blockedAt === 'function' && blockedAt(x, z, pad)) return true; } catch (e) { } try { for (const c of CIRC) { const rr = c.r + pad; if (c.r < 6 && dist2(x, z, c.x, c.z) < rr * rr) return true; } } catch (e) { } return false; }
const SIDEPTS27anim = [[0.5, -0.3], [1.05, 0.2], [0.6, -1.0], [1.15, 0.1]];
function sideBlk27anim(c, I, side) { // how many spots beside that door are blocked (0 = room to get in and out)
  const hw = I.hw, z0 = I.seat[2]; let n = 0;
  for (const q of SIDEPTS27anim) { cw27anim(c, side * (hw + q[0]), z0 + q[1], W27anim); if (blockedPt27anim(W27anim.x, W27anim.z, 0.25)) n++; }
  return n;
}
function sideFree27anim(c, I, side) { return sideBlk27anim(c, I, side) === 0; }
function pickSide27anim(c, I, side) { const a = sideBlk27anim(c, I, side); if (!a) return side; const b = sideBlk27anim(c, I, -side); return b < a ? -side : side; }
// where you stand at the door (car-local): beside and a little behind the opening, clear of the door's swing
function doorStand27anim(I, side, useDoor) { return [side * (I.hw + 0.45), useDoor ? Math.min(I.seat[2] - 0.5, I.hz - 1.2) : I.seat[2] - 0.25]; }
function seatRootY27anim(c, I, r) { const K = (r.sc23 || 0.66) * (r.root.scale.x || 1); return (c.y || 0) + I.seat[1] + 0.06 - 1.095 * K - (FITK27anim * (I.fit ? I.fit.drop : 0)); }
// Fitting under the roof: a cartoon head is tall, so a seated star sinks into the cushion a little, leans back and, if still needed,
// sits a touch smaller until the hair clears the roof. Measured once per car and rig (a ray up from the seat, the head's own outline).
let FITK27anim = 0; const RAY27anim = new THREE.Raycaster(), UP27anim = new THREE.Vector3(0, 1, 0), HIT27anim = [];
function base27anim(r) { if (r.s27anim === undefined) r.s27anim = r.root.scale.x || 1; return r.s27anim; }
function headTop27anim(r) { // head top above the hip joint, rig units, upright
  if (r.ht27anim !== undefined) return r.ht27anim;
  let top = 0.6; try { const h = r.head, inv = new THREE.Matrix4(); h.updateMatrixWorld(true); inv.copy(h.matrixWorld).invert(); const bb = new THREE.Box3(), v = new THREE.Vector3();
    h.traverse(o => { if (!o.isMesh || !o.geometry) return; if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); const b = o.geometry.boundingBox; for (let i = 0; i < 8; i++) { v.set(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z).applyMatrix4(o.matrixWorld).applyMatrix4(inv); if (v.y > top) top = v.y; } });
    top = top * (h.scale.y || 1) + h.position.y + (r.torso ? r.torso.position.y : 0.9); } catch (e) { err27anim(e); top = 2.1; }
  return (r.ht27anim = top);
}
function fit27anim(c, I, r) {
  if (I.fit && I.fit.r === r) return I.fit;
  const F = { r, drop: 0, rec: 0, s: 1, roof: null };
  try {
    const m = c.mesh; m.updateMatrixWorld(true); let roof = 1e9;
    for (const dz of [-0.15, 0.05, 0.2]) {
      V27anim.set(I.seat[0], I.seat[1] + 0.7, I.seat[2] + dz); /* start above the wheel and dash */ m.localToWorld(V27anim); RAY27anim.set(V27anim, UP27anim); RAY27anim.far = 3; HIT27anim.length = 0;
      RAY27anim.intersectObject(m, true, HIT27anim);
      for (const h of HIT27anim) { const o = h.object, mt = o.material; if (!mt || mt.visible === false) continue; /* glass counts: hair should not poke through it either */ let vis = true; for (let q = o; q && q !== m; q = q.parent) if (!q.visible) vis = false; if (!vis) continue;
        V27animB.copy(h.point); m.worldToLocal(V27animB); if (V27animB.y < roof) roof = V27animB.y; break; }
    }
    if (roof < 1e8) {
      F.roof = roof; const K = (r.sc23 || 0.66) * base27anim(r), H = headTop27anim(r) * K;
      let d = I.seat[1] + 0.06 + H - (roof - 0.05);
      if (d > 0) { F.drop = Math.min(d, 0.08); d -= F.drop; }
      if (d > 0) { F.rec = Math.min(0.22, Math.acos(clamp(1 - d / H, -1, 1))); d -= H * (1 - Math.cos(F.rec)); }
      if (d > 0) F.s = Math.max(0.8, 1 - d / (H + 0.06));
    }
  } catch (e) { err27anim(e); }
  return (I.fit = F);
}
// k = 0 standing .. 1 fully seated
// a tool in hand, and a star's own long prop (Will's stick, Erin's rake), stay out of the car
function props27anim(r) {
  if (r.props27anim) return r.props27anim; const out = [];
  try { const v = new THREE.Vector3(), inv = new THREE.Matrix4();
    for (const arm of [r.armL, r.armR]) { arm.updateMatrixWorld(true); inv.copy(arm.matrixWorld).invert();
      for (const q of arm.children) { if (!q.isMesh || !q.geometry || !q.geometry.attributes.position || (typeof W7 !== 'undefined' && q === W7.mesh)) continue; const pa = q.geometry.attributes.position; let mn = 1e9;
        for (let i = 0; i < pa.count; i++) { v.fromBufferAttribute(pa, i).applyMatrix4(q.matrixWorld).applyMatrix4(inv); if (v.y < mn) mn = v.y; } if (mn < -1.0) out.push(q); } } } catch (e) { err27anim(e); }
  return (r.props27anim = out);
}
function tool27anim(r, show) { // only ever shows again what it hid itself
  if (show && !r.hid27anim) return; r.hid27anim = !show;
  if (typeof W7 !== 'undefined' && W7.mesh && W7.mesh.parent === r.armR) W7.mesh.visible = show;
  const L = props27anim(r); for (let i = 0; i < L.length; i++) L[i].visible = show;
}
function applyFit27anim(r, F, k) { const b = base27anim(r); r.root.scale.setScalar(b * (1 + (F.s - 1) * k)); FITK27anim = k; return F.rec * k; }

function seatedPZ27anim(Z, steer, bounce) {
  resetPZ27anim(Z); Z.lLx = Z.lRx = -1.42; Z.lLz = 0.05; Z.lRz = -0.05; Z.tX = -0.1; Z.hX = 0.08;
  Z.aLx = -1.2; Z.aRx = -1.2; Z.aLz = 0.18 + steer * 0.25; Z.aRz = -0.18 + steer * 0.25; Z.hY = -steer * 0.28; Z.tZ = steer * 0.05 + bounce * 0.3;
}
function enter27anim() {
  const c = car, r = P.rig, prev = A27anim;
  const I = carInfo27anim(c);
  let side = I.side, useDoor = !!I.door;
  { const s2 = pickSide27anim(c, I, side); if (s2 !== side) { side = s2; useDoor = false; M27anim.otherSide++; } }
  const [ax, az] = doorStand27anim(I, side, useDoor); cw27anim(c, ax, az, W27anim);
  let sx = r.root.position.x, sy = r.root.position.y, sz = r.root.position.z;
  if (!P.onFoot && !(prev && prev.kind === 'out')) { sx = P.x; sz = P.z; }
  const dist = Math.hypot(W27anim.x - sx, W27anim.z - sz);
  const tele = dist > 4.6 || !r.root.visible; if (tele) { sx = W27anim.x; sz = W27anim.z; sy = groundH27anim(sx, sz); M27anim.teleportStart++; }
  const tw = tele ? 0 : clamp(dist / 6.5, 0.05, 0.3), to = useDoor ? 0.14 : 0, ts = 0.26, tc = useDoor ? 0.12 : 0.05;
  P.onFoot = false; c.bv = (c.bv || 0) + 1.2;
  A27anim = { kind: 'in', c, r, I, side, useDoor, t: 0, tw, to, ts, tc, total: tw + to + ts + tc, sx, sy, sz, yaw0: r.root.rotation.y, ax, az, snd: 0, fast: false, from: prev && prev.kind === 'out' ? 'out' : '' };
  if (!useDoor) { SFX.door(); A27anim.snd = 1; M27anim.doorless++; } else M27anim.doors++;
  M27anim.enters++; r.root.visible = true; r.root.scale.setScalar(base27anim(r));
}
function exit27anim() {
  const c = car, r = P.rig, prev = A27anim;
  const I = carInfo27anim(c);
  let side = I.side, useDoor = !!I.door;
  { const s2 = pickSide27anim(c, I, side); if (s2 !== side) { side = s2; useDoor = false; M27anim.otherSide++; } }
  // where you end up: beside the door, clear of the car and the door's swing
  cw27anim(c, side * (I.hw + 1.15), I.seat[2] + 0.1, W27anim);
  P.onFoot = true; P.x = W27anim.x; P.z = W27anim.z; P.vy = 0; P.ground = true;
  const o = { x: P.x, z: P.z }; collideStatic(o, 0.5); P.x = o.x; P.z = o.z; P.y = typeof gH21 === 'function' ? gH21(P.x, P.z) : 0;
  P.yaw = c.yaw; r.root.visible = true; r.root.scale.setScalar(base27anim(r)); c.vx *= 0.3; c.vz *= 0.3; SFX.door(); c.bv = (c.bv || 0) + 1;
  const G = g27anim(r); G.px = P.x; G.pz = P.z; G.v = 0; G.pyaw = P.yaw;
  // still walking up to the door when asked to get out again: just stay out
  if (prev && prev.kind === 'in' && prev.c === c && prev.t < prev.tw) { A27anim = null; if (useDoor) setDoor27anim(I, 0); return; }
  const [bx, bz] = doorStand27anim(I, side, useDoor);
  const to = useDoor ? (prev && prev.kind === 'in' && I.door && I.door.open > 0.5 ? 0.03 : 0.12) : 0, tr = 0.24, tc = useDoor ? 0.12 : 0;
  A27anim = { kind: 'out', c, r, I, side, useDoor, t: 0, to, tr, tc, tw: 0.13, total: to + tr + tc + 0.13, bx, bz, snd: 0, fast: false, act: Math.random() < 0.35 };
  M27anim.exits++; if (useDoor) M27anim.doors++; else M27anim.doorless++;
}
function finish27anim(A, aborted) {
  if (aborted) M27anim.aborts++;
  try { if (A.I && A.useDoor) setDoor27anim(A.I, 0); } catch (e) { err27anim(e); }
  const r = A.r; A27anim = null; if (!r) return;
  if (A.kind === 'out' || P.onFoot || r !== P.rig) { applyFit27anim(r, A.I && A.I.fit || { s: 1, rec: 0 }, 0); tool27anim(r, true); }
  if (A.kind === 'in') { if (P.onFoot) { r.root.visible = true; return; } r.root.visible = !!(A.I && A.I.showSeat && A.c === car); if (!r.root.visible) M27anim.hidden++; }
  else { r.root.visible = true; r.root.rotation.x = r.root.rotation.z = 0; if (!aborted && A.act && P.onFoot && !r.act) rigAct(r, pick(['shrug', 'stretch', 'wave']), 0.9); }
}
function carAnim27anim(dt) {
  const r = P.rig, A = A27anim;
  if (A) {
    if (A.r !== r || A.c !== car || !r || (A.kind === 'in' && P.onFoot) || (A.kind === 'out' && !P.onFoot) || (typeof IN7 !== 'undefined' && IN7.room)) { finish27anim(A, true); return; }
    const c = A.c, I = A.I, Z = PZ27anim, K = (r.sc23 || 0.66) * (r.root.scale.x || 1), G = g27anim(r);
    // input or a moving car skips ahead, so play stays snappy
    if (!A.fast) { if (A.kind === 'in' ? (Math.abs(inp.throttle) > 0.1 || inp.brake > 0.1 || Math.abs(inp.steer) > 0.35 || Math.abs(carSpeed(c)) > 4) : (Math.hypot(inp.mx, inp.mz) > 0.2 || (typeof W7 !== 'undefined' && (W7.atkT > 0 || W7.spray)) || P.kickT > 0 || P.ground === false || Math.hypot(c.vx, c.vz) > 6)) { A.fast = true; M27anim.fast++; } }
    A.t += dt * (A.fast ? (A.kind === 'in' ? 4 : 3.5) : 1);
    if (A.t >= A.total) { finish27anim(A, false); if (!P.onFoot && r.root.visible) seated27anim(r, dt); return; }
    const t = A.t, s = A.side, near = s > 0 ? 'R' : 'L'; // the arm on the car's side (facing forward on the +x side, the car is on your right)
    const yawC = c.yaw, cy = c.y || 0, B = c.mesh.userData.body, bounce = B ? B.position.y : 0;
    const F = fit27anim(c, I, r); let fk;
    if (A.kind === 'in') fk = t < A.tw + A.to ? 0 : t < A.tw + A.to + A.ts ? ease27anim((t - A.tw - A.to) / A.ts) : 1;
    else fk = t < A.to ? 1 : t < A.to + A.tr ? 1 - ease27anim((t - A.to) / A.tr) : 0;
    const rec = applyFit27anim(r, F, fk); tool27anim(r, A.kind === 'in' ? t < A.tw + A.to * 0.5 : t > A.to + A.tr * 0.5);
    resetPZ27anim(Z); let x, z, y, yaw, door = 0;
    if (A.kind === 'in') {
      cw27anim(c, A.ax, A.az, W27anim); const gy = groundH27anim(W27anim.x, W27anim.z);
      if (t < A.tw) { // walk to the door
        const u = t / A.tw, e = ease27anim(u); x = lerp(A.sx, W27anim.x, e); z = lerp(A.sz, W27anim.z, e); y = lerp(A.sy, gy, e);
        const mv = Math.atan2(W27anim.x - A.sx, W27anim.z - A.sz); yaw = lerpAng(A.yaw0, mv, Math.min(1, u * 3)); yaw = lerpAng(yaw, yawC - s * 0.45, sm27anim(0.55, 1, u));
        const v = Math.hypot(W27anim.x - A.sx, W27anim.z - A.sz) / A.tw * (1.5 * Math.sin(Math.PI * u) + 0.2); Z.dgL = Z.dgR = 0; gait27anim(Z, G, Math.min(9, v), dt, K, true);
      } else if (t < A.tw + A.to) { // reach and open
        const u = (t - A.tw) / A.to; x = W27anim.x; z = W27anim.z; y = gy; yaw = yawC - s * 0.45; door = 1 - (1 - u) * (1 - u);
        if (!A.snd) { A.snd = 1; SFX.door(); }
        const ax = -1.25 - 0.1 * door, az = (-0.3 + 0.75 * door); if (near === 'R') { Z.aRx = ax; Z.aRz = az; } else { Z.aLx = ax; Z.aLz = -az; }
        Z.tX = 0.08; Z.hY = -s * 0.2; Z.tY = s * 0.1 * door;
      } else if (t < A.tw + A.to + A.ts) { // step in and sit
        const u = (t - A.tw - A.to) / A.ts, e = ease27anim(u); door = 1;
        cw27anim(c, lerp(A.ax, I.seat[0], e), lerp(A.az, I.seat[2], e), W27animB); x = W27animB.x; z = W27animB.z;
        const yS = seatRootY27anim(c, I, r) + bounce; y = lerp(gy, yS, e) + Math.sin(Math.PI * u) * 0.08; yaw = lerpAng(yawC - s * 0.45, yawC, e);
        const sit = sm27anim(0.15, 1, u), lead = sm27anim(0, 0.6, u); // the inside leg goes in first
        Z.lLx = -1.42 * (s > 0 ? sit : lead * 0.6 + sit * 0.4); Z.lRx = -1.42 * (s > 0 ? lead * 0.6 + sit * 0.4 : sit); Z.lLs = Z.lRs = 1 - 0.1 * Math.sin(Math.PI * u);
        Z.tX = 0.36 * Math.sin(Math.PI * u) - 0.1 * e; Z.hX = 0.25 * Math.sin(Math.PI * u) + 0.08 * e; Z.hipY = 1;
        Z.aLx = lerp(0, -1.2, e); Z.aRx = lerp(0, -1.2, e); Z.aLz = lerp(-0.25, 0.18, e); Z.aRz = lerp(0.25, -0.18, e);
        if (near === 'R') { Z.aRx = lerp(-1.35, -0.9, e); Z.aRz = lerp(0.45, 0.6, e); } else { Z.aLx = lerp(-1.35, -0.9, e); Z.aLz = lerp(-0.45, -0.6, e); }
      } else { // close the door
        const u = (t - A.tw - A.to - A.ts) / A.tc; door = 1 - u * u * u;
        cw27anim(c, I.seat[0], I.seat[2], W27animB); x = W27animB.x; z = W27animB.z; y = seatRootY27anim(c, I, r) + bounce; yaw = yawC;
        seatedPZ27anim(Z, 0, 0); const pull = Math.sin(Math.PI * Math.min(1, u * 1.2));
        if (near === 'R') { Z.aRx = lerp(-0.9, -1.2, u); Z.aRz = lerp(0.6, -0.18, u) + 0.2 * pull; } else { Z.aLx = lerp(-0.9, -1.2, u); Z.aLz = lerp(-0.6, 0.18, u) - 0.2 * pull; }
        Z.tY = s * -0.12 * pull;
        if (u > 0.85 && A.snd < 2) { A.snd = 2; if (A.useDoor) SFX.door(); }
      }
    } else { // out
      const t1 = A.to, t2 = A.to + A.tr, t3 = t2 + A.tc;
      cw27anim(c, A.bx, A.bz, W27anim); const gy = groundH27anim(W27anim.x, W27anim.z);
      if (t < t1) { // push the door open
        const u = t / t1; door = 1 - (1 - u) * (1 - u); cw27anim(c, I.seat[0], I.seat[2], W27animB); x = W27animB.x; z = W27animB.z; y = seatRootY27anim(c, I, r) + bounce; yaw = yawC;
        seatedPZ27anim(Z, 0, 0); if (near === 'R') { Z.aRx = -1.1; Z.aRz = lerp(-0.18, 0.6, door); } else { Z.aLx = -1.1; Z.aLz = lerp(0.18, -0.6, door); } Z.hY = -s * 0.3;
      } else if (t < t2) { // swing the legs out and stand up beside the car
        const u = (t - t1) / A.tr, e = ease27anim(u); door = 1;
        cw27anim(c, lerp(I.seat[0], A.bx, e), lerp(I.seat[2], A.bz, e), W27animB); x = W27animB.x; z = W27animB.z;
        y = lerp(seatRootY27anim(c, I, r) + bounce, gy, e) + Math.sin(Math.PI * u) * 0.06; yaw = lerpAng(yawC, yawC - s * 0.5, e);
        const up = sm27anim(0.2, 1, u), outL = sm27anim(0, 0.55, u);
        const lo = -1.42 * (1 - outL) + 0.12 * outL, li = -1.42 * (1 - up); // the outside leg steps down first
        if (s > 0) { Z.lLx = lo * (1 - up) + 0.0 * up; Z.lRx = li; } else { Z.lRx = lo * (1 - up); Z.lLx = li; }
        Z.lLs = Z.lRs = 1 - 0.1 * Math.sin(Math.PI * u); Z.tX = 0.38 * Math.sin(Math.PI * u) - 0.1 * (1 - e); Z.hX = 0.22 * Math.sin(Math.PI * u);
        Z.aLx = lerp(-1.2, 0.04, e); Z.aRx = lerp(-1.2, 0.04, e); Z.aLz = lerp(0.18, -0.06, e); Z.aRz = lerp(-0.18, 0.06, e);
        if (near === 'R') { Z.aRx = lerp(-1.1, -0.8, e); Z.aRz = 0.6; } else { Z.aLx = lerp(-1.1, -0.8, e); Z.aLz = -0.6; }
      } else if (t < t3) { // swing the door shut
        const u = (t - t2) / A.tc; door = 1 - u * u; x = W27anim.x; z = W27anim.z; y = gy; yaw = lerpAng(yawC - s * 0.5, P.yaw, u * 0.5);
        const pz = Math.sin(Math.PI * u); if (near === 'R') { Z.aRx = -1.05; Z.aRz = lerp(0.6, -0.35, u); } else { Z.aLx = -1.05; Z.aLz = lerp(-0.6, 0.35, u); }
        Z.tY = -s * 0.25 * pz; Z.hY = s * 0.2 * pz; Z.tX = 0.06;
        if (u > 0.8 && A.snd < 2) { A.snd = 2; SFX.door(); }
      } else { // walk to where you stand (P), which may have moved if you are already steering
        const u = (t - t3) / A.tw, e = ease27anim(u); x = lerp(W27anim.x, P.x, e); z = lerp(W27anim.z, P.z, e); y = lerp(gy, P.y, e); yaw = lerpAng(yawC - s * 0.5, P.yaw, e);
        const v = Math.hypot(P.x - W27anim.x, P.z - W27anim.z) / A.tw; Z.dgL = Z.dgR = 0; gait27anim(Z, G, Math.min(9, v * (1.4 * Math.sin(Math.PI * u) + 0.3)), dt, K, true);
        G.px = P.x; G.pz = P.z;
      }
    }
    if (A.useDoor) setDoor27anim(I, door);
    r.root.visible = true; r.root.position.set(x, y, z); r.root.rotation.set(0, yaw, 0);
    Z.tX -= rec; Z.hX += rec * 0.6; applyPZ27anim(r, Z);
    return;
  }
  if (!P.onFoot && r) { if (car && car.mesh && carInfo27anim(car).showSeat) seated27anim(r, dt); else if (r.root.visible) r.root.visible = false; }
}
// seated at the wheel, seen through the glass (only when the car has a seat and a see-through cabin)
function seated27anim(r, dt) {
  const c = car, I = carInfo27anim(c), B = c.mesh.userData.body, Z = PZ27anim; M27anim.seatedFrames++;
  if (!r.root.visible) { r.root.visible = true; M27anim.seatedVis++; }
  const F = fit27anim(c, I, r), rec = applyFit27anim(r, F, 1); tool27anim(r, false);
  V27anim.set(I.seat[0], I.seat[1] + 0.06 - F.drop - 1.095 * (r.sc23 || 0.66) * (r.root.scale.x || 1), I.seat[2]);
  if (B) { V27anim.applyEuler(B.rotation).add(B.position); }
  V27anim.applyAxisAngle(Y27anim, c.yaw); r.root.position.set(c.x + V27anim.x, (c.y || 0) + V27anim.y, c.z + V27anim.z);
  if (B) Q27animB.setFromEuler(B.rotation); else Q27animB.identity();
  Q27anim.setFromAxisAngle(Y27anim, c.yaw).multiply(Q27animB); r.root.quaternion.copy(Q27anim);
  seatedPZ27anim(Z, clamp(c.steer || inp.steer || 0, -1, 1), clamp((c.bv || 0) * 0.01, -0.06, 0.06)); Z.tX -= rec; Z.hX += rec * 0.6; applyPZ27anim(r, Z);
}

// ---------- hooks ----------
const _enterCar27anim = enterCar, _exitCar27anim = exitCar, _updateCarAnim27anim = updateCarAnim, _updateFoot27anim = updateFoot;
try {
  enterCar = function () { if (!car || !P.rig || !car.mesh) return _enterCar27anim.apply(this, arguments); try { return enter27anim(); } catch (e) { err27anim(e); A27anim = null; return _enterCar27anim.apply(this, arguments); } };
  exitCar = function () { if (!car || !P.rig || !car.mesh) return _exitCar27anim.apply(this, arguments); try { return exit27anim(); } catch (e) { err27anim(e); A27anim = null; return _exitCar27anim.apply(this, arguments); } };
  updateCarAnim = function (dt) { if (CARANIM) return _updateCarAnim27anim.apply(this, arguments); try { carAnim27anim(dt); } catch (e) { err27anim(e); const A = A27anim; A27anim = null; try { if (A && A.r) A.r.root.visible = P.onFoot; } catch (e2) { } } };
  updateFoot = function (dt, t) { _updateFoot27anim.apply(this, arguments); try { footPose27anim(dt, t); } catch (e) { err27anim(e); } };
} catch (e) { err27anim(e); }
window.__oj27anim = { M27anim, HOLD27anim, ATK27anim, get A() { return A27anim; }, get G() { return P.rig && P.rig.g27a; },
  info: () => car && car.mesh ? carInfo27anim(car) : null, sideFree: s => { const I = carInfo27anim(car); return sideFree27anim(car, I, s); }, blocked: (x, z, p) => blockedPt27anim(x, z, p), spawn: (type, x, z, yaw) => spawnCar(type, x, z, yaw || 0), give: k => { try { giveW7(k, true); } catch (e) { err27anim(e); } }, err27anim };

// ===== r28_anim.js (round 24, area "anim"): tool use with weight, hit effects, fair aim, knockdowns, the tool stowed for the car =====
// Owner: "One on animations and weapon uses." Builds on r27_anim.js (gait, holds, car entry); player only, NPC animation untouched.
//  - Every tool swing now has four readable beats: wind-up (anticipation, the hit waits for it: 0 to 0.16 s by tool weight),
//    strike (fast, with a cartoon swoosh trail), a hold on contact (hit-stop, only when something was hit), follow-through and recovery.
//    Each tool has its own move: plunger forehand / backhand / two-hand FULL FLUSH plunge and yank, wrench overhead chop, skillet
//    tennis swings, rake pirouette, snake whip and yank, overhand throws (the item leaves the hand and a new one pops back), cooler
//    heave, selfie pose with a peace sign. Damage, reach and cooldowns in weapons7 are unchanged; only the hit moment waits for the wind-up.
//  - Presses are buffered (0.2 s), so a tap just before the cooldown ends still swings (helps touch).
//  - Attacks layer over the gait: legs keep walking or running (no foot sliding), the crouch fades out while moving.
//  - Hit effects, cartoon only: knockback is weapons7's own; added squash-and-wobble on whoever is hit, sparks off cars for the wrench,
//    a CLANG ring for the skillet, suction rings for the plunger, splashes for the jet, ground rings for bursts. Pooled, no lights.
//  - Aim: the target the swing will snap to is the one marked (a ring on the ground under them), chosen against the stick direction
//    when you move or the camera when you don't, sticky for a moment so it doesn't flick between two neighbours; wider cone on
//    touch and pad; the body turns to the target during the wind-up and steps in (up to 0.9 m) when a melee target is just out of reach.
//  - Getting slapped is now a knockdown: thrown back (no more 1.6 m teleport), land on your back (or sit down hard by a wall),
//    dazed stars, spring back up; input waits about a second (any press after 0.2 s on the ground gets you up sooner).
//  - Cars: the held tool is slung over the shoulder onto your back as you walk to the door, tucked away as you sit, and drawn
//    from the back after you get out (it used to vanish the moment entry started).
//  - A little life on the held tool (it lags and swings with the arm) and the head watches the marked target.
const M28anim = { err: 0, firstErr: '', winds: 0, fires: 0, strikes: 0, holds: 0, buffered: 0, cancels: 0, lunges: 0, trails: 0, trailFrames: 0, spins: 0, throwsHidden: 0, popBack: 0,
  sparks: 0, rings: 0, wobbles: 0, splash: 0, aims: 0, aimHits: 0, sticky: 0, marks: 0, markFrames: 0, looks: 0,
  slow: 0, knocks: 0, knockSit: 0, slapsShrugged: 0, downs: 0, getups: 0, quickUp: 0, stows: 0, stowBack: 0, tucks: 0, draws: 0, drawDone: 0, stowAbort: 0,
  layerFrames: 0, maxLieSink: 0, ms: 0, msMax: 0, last: '' };
function err28anim(e) { M28anim.err++; if (!M28anim.firstErr) M28anim.firstErr = String(e && e.stack || e).slice(0, 400); }
const now28anim = () => (typeof window !== 'undefined' && window.__ojNow28) ? window.__ojNow28() : (typeof performance !== 'undefined' && performance.now) ? performance.now() : 0;
let FMS28anim = 0; // this frame's own cost so far (ms)
const ez28anim = t => t * t * (3 - 2 * t), eo28anim = t => 1 - (1 - t) * (1 - t), ei28anim = t => t * t;
const NA28 = NaN;

// ---------- moves: channels [armR x, armR z, tool x, armL x, armL z, torso x+, torso y+, hip drop+, head x+, torso z+, tool z, hip spin+] ----------
// Channels 0-4 and 10 are absolute (NaN = keep what the hold/gait gave); 5-9 and 11 add onto the gait pose.
// w wind-up, s strike, h hit-stop (only when the swing connects; hAlways = always), f follow-through, r recovery (seconds).
const MOV28anim = {
  fore: { w: 0.06, s: 0.045, h: 0.05, f: 0.11, r: 0.26, trail: 0xffe0e0, tip: 1.3,
    W: [-1.9, 1.05, -1.25, 0.15, -0.3, -0.04, 0.55, 0.03, 0, 0, 0, 0], H: [-1.55, -0.12, -0.25, 0.35, -0.45, 0.12, -0.3, 0.05, 0.02, 0, 0, 0], T: [-1.35, -0.75, -0.35, 0.3, -0.5, 0.18, -0.85, 0.06, 0.06, 0, 0, 0] },
  back: { w: 0.06, s: 0.045, h: 0.05, f: 0.11, r: 0.26, trail: 0xffe0e0, tip: 1.3,
    W: [-1.6, -0.9, -1.0, 0.1, -0.35, -0.04, -0.7, 0.03, 0, 0, 0, 0], H: [-1.55, 0.15, -0.25, 0.3, -0.45, 0.12, 0.25, 0.05, 0.02, 0, 0, 0], T: [-1.4, 1.0, -0.4, 0.25, -0.5, 0.16, 0.8, 0.06, 0.05, 0, 0, 0] },
  flush: { w: 0.12, s: 0.05, h: 0.07, hAlways: true, f: 0.18, r: 0.32, trail: 0x9fd8ff, tip: 1.3,
    W: [-3.0, -0.1, -0.1, -2.9, 0.3, -0.26, 0, -0.02, -0.15, 0, 0, 0], H: [-0.85, -0.05, -0.45, -0.9, 0.35, 0.45, 0, 0.22, 0.2, 0, 0, 0], T: [-1.3, 0.05, -1.2, -1.4, 0.4, -0.15, 0, 0.12, -0.1, 0, 0, 0] },
  chop: { w: 0.16, s: 0.05, h: 0.075, f: 0.12, r: 0.34, trail: 0xe8eef4, tip: 1.1,
    W: [-3.3, 0.0, -0.6, -3.1, 0.35, -0.3, 0.25, -0.03, -0.2, 0, 0, 0], H: [-0.95, 0.0, -0.3, -0.95, 0.35, 0.5, -0.05, 0.24, 0.25, 0, 0, 0], T: [-0.6, 0.0, -0.15, -0.65, 0.35, 0.6, -0.08, 0.28, 0.3, 0, 0, 0] },
  panF: { w: 0.08, s: 0.045, h: 0.06, f: 0.12, r: 0.28, trail: 0xffc070, tip: 1.15,
    W: [-1.5, 1.2, -1.2, 0.2, -0.35, -0.02, 0.65, 0.04, 0, 0, 0.5, 0], H: [-1.45, -0.05, -0.15, 0.35, -0.5, 0.1, -0.25, 0.06, 0.02, 0, 0.0, 0], T: [-1.3, -0.85, -0.3, 0.3, -0.55, 0.15, -0.9, 0.07, 0.05, 0, -0.4, 0] },
  panB: { w: 0.08, s: 0.045, h: 0.06, f: 0.12, r: 0.28, trail: 0xffc070, tip: 1.15,
    W: [-1.5, -0.95, -1.0, 0.15, -0.35, -0.02, -0.75, 0.04, 0, 0, -0.5, 0], H: [-1.45, 0.1, -0.15, 0.3, -0.5, 0.1, 0.25, 0.06, 0.02, 0, 0.0, 0], T: [-1.3, 1.05, -0.3, 0.25, -0.55, 0.14, 0.85, 0.07, 0.05, 0, 0.4, 0] },
  spin: { w: 0.08, s: 0.04, h: 0, f: 0.41, r: 0.25, trail: 0xb8f0a0, tip: 1.62, spin: true,
    W: [-0.5, 0.9, -0.6, -0.4, -0.9, 0.05, -0.6, 0.06, 0, 0, 0, 0], H: [-0.35, 1.42, -0.05, -0.3, -1.2, 0.16, 0, 0.1, 0.06, -0.1, 0, 0], T: [-0.35, 1.42, -0.05, -0.3, -1.2, 0.16, 0, 0.1, 0.06, -0.1, 0, 0] },
  whip: { w: 0.08, s: 0.04, h: 0.05, f: 0.2, r: 0.28, trail: 0xc0c0c0, tip: 1.0,
    W: [0.5, 0.25, 0.4, -0.2, -0.2, -0.05, 0.35, 0.02, 0, 0, 0, 0], H: [-1.75, 0.0, -0.05, -0.3, -0.35, 0.15, -0.3, 0.04, 0.02, 0, 0, 0], T: [-0.6, 0.2, 0.6, -0.9, 0.3, -0.18, 0.25, 0.08, -0.08, 0, 0, 0] },
  throw: { w: 0.09, s: 0.04, h: 0, f: 0.15, r: 0.3, trail: 0, tip: 0.4, release: true,
    W: [-3.4, 0.35, -0.6, -1.5, -0.25, -0.18, 0.6, 0.02, -0.05, 0, 0, 0], H: [-2.0, 0.15, -0.6, -0.6, -0.45, 0.12, 0.0, 0.03, 0.02, 0, 0, 0], T: [-0.3, -0.4, 0.1, 0.25, -0.5, 0.32, -0.6, 0.08, 0.1, 0, 0, 0] },
  heave: { w: 0, s: 0.03, h: 0, f: 0.05, r: 0.1, trail: 0, tip: 0.5,
    W: [NA28, NA28, NA28, NA28, NA28, 0, 0, 0, 0, 0, 0, 0], H: [-1.25, -0.1, 1.1, -1.25, 0.34, -0.08, 0.06, -0.02, -0.04, 0, 0, 0], T: [-1.2, -0.1, 1.05, -1.2, 0.34, -0.06, 0.04, -0.01, -0.03, 0, 0, 0] },
  pose: { w: 0.1, s: 0.04, h: 0.25, hAlways: true, f: 0.05, r: 0.3, trail: 0, tip: 1.4,
    W: [-2.7, 0.3, -0.3, NA28, NA28, -0.04, 0.1, 0, -0.08, 0, 0, 0], H: [-2.55, 0.3, -0.5, -2.45, 0.55, -0.05, 0.12, 0.02, -0.12, -0.08, 0, 0], T: [-2.55, 0.3, -0.5, -2.45, 0.55, -0.05, 0.12, 0.02, -0.12, -0.08, 0, 0] },
};
function move28anim(k, combo, n) {
  if (k === 'plunger') return combo === 3 ? 'flush' : combo === 2 ? 'back' : 'fore';
  if (k === 'wrench') return 'chop';
  if (k === 'skillet') return n % 2 ? 'panB' : 'panF';
  if (k === 'rake') return 'spin';
  if (k === 'snake') return 'whip';
  if (k === 'zucchini' || k === 'slushie') return 'throw';
  if (k === 'cooler') return 'heave';
  if (k === 'selfie') return 'pose';
  return null;
}
// tool tip / inner point along the tool (tool space, -y from the hand) for the trail
const TIP28anim = { plunger: [0, -1.3, 0.55], wrench: [0.12, -1.1, 0.5], skillet: [0, -1.2, 0.45], rake: [0, -1.62, 0.6], snake: [0, -1.0, 0.4], selfie: [0, -1.4, 0.5] };
// the state of the current swing (one player)
const SW28anim = { mv: null, A: null, k: '', ph: '', e: 0, contact: 0, n: 0, pend: 0, pendDur: 0, pendK: '', buf: 0, aimYaw: NaN, lunge: 0, lungeX: 0, lungeZ: 0, prevAtk: 0, hideT: -1, popT: -1, spinA: 0, combo: 0 };

// ---------- the pose layer: runs inside r27's applyPZ, after the gait and hold pose are known ----------
const L28anim = { on: false, wm: 0, grounded: true, prevArm: 0, toolLag: 0, toolLagV: 0, headY: 0 };
function ch28anim(Mv, i, b) { // the value of channel i now, from base b
  const W = Mv.W[i], H = Mv.H[i], Tt = Mv.T[i]; if (H !== H) return b;
  const w = W !== W ? b : W, th = Tt !== Tt ? H : Tt, S = SW28anim;
  switch (S.ph) {
    case 'wind': return Mv.w > 0 ? b + (w - b) * eo28anim(Math.min(1, S.e / Mv.w)) : b;
    case 'strike': { const u = Math.min(1, S.e / Mv.s); const from = Mv.w > 0 ? w : b; return from + (H - from) * ei28anim(u); }
    case 'hold': return H;
    case 'thru': return H + (th - H) * eo28anim(Math.min(1, S.e / Math.max(0.01, Mv.f)));
    case 'rec': return th + (b - th) * ez28anim(Math.min(1, S.e / Math.max(0.01, Mv.r)));
  }
  return b;
}
function swingPose28anim(Z, dt) {
  const S = SW28anim, Mv = S.A; if (!Mv) return;
  const wm = L28anim.wm, lowK = 1 - 0.8 * wm; // moving: the legs keep the gait, the crouch fades
  const bR = Z.aRx, bRz = Z.aRz, bT = Z.toolX, bL = Z.aLx, bLz = Z.aLz, bTz = Z.toolZ;
  Z.aRx = ch28anim(Mv, 0, bR); Z.aRz = ch28anim(Mv, 1, bRz); Z.toolX = ch28anim(Mv, 2, bT); Z.aLx = ch28anim(Mv, 3, bL); Z.aLz = ch28anim(Mv, 4, bLz);
  Z.tX += ch28anim(Mv, 5, 0); const twist = ch28anim(Mv, 6, 0); Z.tY += twist; Z.hY -= twist * 0.6; // eyes stay on the target while the chest turns Z.hipY -= ch28anim(Mv, 7, 0) * lowK; Z.hX += ch28anim(Mv, 8, 0) - ch28anim(Mv, 5, 0) * 0.35; Z.tZ += ch28anim(Mv, 9, 0);
  Z.toolZ = ch28anim(Mv, 10, bTz);
  if (S.ph === 'hold') { const q = Math.sin(S.e * 110) * 0.035 * (1 - S.e / Math.max(0.01, Mv.h)); Z.aRx += q; Z.toolZ += S.k === 'skillet' ? q * 6 : q; } // the shudder of contact
  if (Mv.spin) { // a full turn on the spot during the sweep (hips and everything above them)
    let a = 0; if (S.ph === 'strike') a = 0.25 * ei28anim(Math.min(1, S.e / Mv.s)); else if (S.ph === 'thru') a = 0.25 + 0.75 * eo28anim(Math.min(1, S.e / Mv.f)); else if (S.ph === 'rec') a = 1;
    else if (S.ph === 'wind') a = -0.06 * eo28anim(Math.min(1, S.e / Mv.w));
    S.spinA = a; Z.hipRY += Math.PI * 2 * a * (S.ph === 'rec' ? 0 : 1);
  }
  // the selfie: the head tips toward the phone
  if (S.k === 'selfie' && (S.ph === 'hold' || S.ph === 'strike')) Z.hZ += 0.22;
}
// knockdown pose (full body)
const KD28anim = { on: false, ph: '', t: 0, vx: 0, vz: 0, sit: false, yaw: 0, w: 0, stars: null, quick: false, air: 0, imm: 0 };
let LIEY28anim = 0.27; // hip height lying on the back (rig units), measured from the rig on first use
function kdPose28anim(Z, r, dt) {
  const K = KD28anim; if (!K.on) return;
  K.w = Math.min(1, K.w + dt / 0.06); const w = K.w; const bl = (key, v) => { Z[key] += (v - Z[key]) * w; };
  const sit = K.sit;
  const lieRX = sit ? -0.42 : -1.5, lieY = sit ? 0.46 : LIEY28anim, legX = sit ? -1.22 : -0.04;
  if (K.ph === 'air') {
    const u = Math.min(1, K.t / 0.35), fl = Math.sin(K.t * 26);
    bl('hipRX', lieRX * 0.55 * eo28anim(u)); bl('hipY', 1); bl('lLx', -0.7 - 0.2 * u); bl('lRx', -0.35 - 0.3 * u); bl('lLs', 0.95); bl('lRs', 0.95); bl('lLz', -0.12); bl('lRz', 0.12);
    bl('aLx', -2.5 + fl * 0.35); bl('aRx', -2.3 - fl * 0.35); bl('aLz', -0.7); bl('aRz', 0.7); bl('tX', -0.25); bl('hX', -0.3); bl('tY', 0); bl('hY', 0);
    Z.dgL = Z.dgR = 0;
  } else if (K.ph === 'down') {
    const u = Math.min(1, K.t / 0.12), bounce = Math.sin(Math.min(1, K.t / 0.22) * Math.PI) * 0.06 * (1 - Math.min(1, K.t / 0.22));
    const rx = lerp(lieRX * 0.55, lieRX, eo28anim(u)), hy = lerp(0.75, lieY, eo28anim(u)) + bounce;
    bl('hipRX', rx); bl('hipY', hy); bl('hipX', 0); bl('hipRY', 0); bl('hipRZ', 0); bl('lLx', legX + 0.04); bl('lRx', legX - 0.08); bl('lLs', 1); bl('lRs', 1); bl('lLz', -0.16); bl('lRz', 0.16);
    if (sit) { bl('aLx', 0.75); bl('aRx', 0.75); bl('aLz', -0.35); bl('aRz', 0.35); bl('tX', 0.12); bl('hX', 0.1); }
    else { bl('aLx', -0.35); bl('aRx', -0.35); bl('aLz', -1.25); bl('aRz', 1.25); bl('tX', 0); bl('hX', 0.38 + Math.sin(K.t * 3) * 0.05); }
    bl('tY', 0); bl('tZ', 0); bl('hY', Math.sin(K.t * 4.2) * 0.3); bl('hZ', 0); bl('sqY', 1); bl('bank', 0); Z.dgL = Z.dgR = 0;
  } else if (K.ph === 'up') { // roll up to sitting, then spring onto the feet
    const u = Math.min(1, K.t / 0.42), a = Math.min(1, u / 0.45), b = clamp((u - 0.45) / 0.55, 0, 1);
    const rxSit = -0.42, ySit = 0.46;
    let rx = lerp(lieRX, rxSit, eo28anim(a)), hy = lerp(lieY, ySit, eo28anim(a)), lx = lerp(legX, -1.22, eo28anim(a));
    if (b > 0) { const e = eo28anim(b); rx = lerp(rxSit, 0, e); hy = lerp(ySit, 1, e) + Math.sin(Math.PI * b) * 0.18; lx = lerp(-1.22, 0, ez28anim(b)); }
    bl('hipRX', rx); bl('hipY', hy); bl('lLx', lx); bl('lRx', lx * (b > 0 ? 0.8 : 1)); bl('lLs', 1); bl('lRs', 1); bl('lLz', -0.1 * (1 - b)); bl('lRz', 0.1 * (1 - b));
    bl('aLx', b > 0 ? lerp(0.8, -0.6, b) : lerp(-0.35, 0.8, a)); bl('aRx', b > 0 ? lerp(0.8, -0.6, b) : lerp(-0.35, 0.8, a)); bl('aLz', -0.4); bl('aRz', 0.4); bl('tX', b > 0 ? 0.3 * Math.sin(Math.PI * b) : 0.15 * a); bl('hX', 0.15 * (1 - b)); bl('tY', 0); bl('hY', 0);
    Z.dgL = Z.dgR = 0;
  }
}
// tool life: the held tool lags behind fast arm moves and settles with a little overshoot
function toolLife28anim(Z, dt) {
  const L = L28anim, armV = (Z.aRx - L.prevArm) / Math.max(1e-3, dt); L.prevArm = Z.aRx;
  if (!(dt > 0) || !isFinite(armV)) return;
  const tgt = clamp(armV * 0.025, -0.35, 0.35); // lags the arm's turn
  L.toolLagV += ((tgt - L.toolLag) * 260 - L.toolLagV * 18) * dt; L.toolLag += L.toolLagV * dt; L.toolLag = clamp(L.toolLag, -0.4, 0.4);
  Z.toolX += L.toolLag * (SW28anim.A ? 0.5 : 1);
}
const _applyPZ28anim = applyPZ27anim;
function layer28anim(r, Z) {
  const t0 = now28anim(); M28anim.layerFrames++;
  const dt = L28anim.dt || 1 / 60, G = r.g27a; L28anim.wm = G ? (G.wm || 0) : 0; L28anim.grounded = P.ground !== false;
  const hasTool = typeof W7 !== 'undefined' && W7.mesh && W7.mesh.parent === r.armR;
  if (SW28anim.A && hasTool && !KD28anim.on) swingPose28anim(Z, dt);
  if (hasTool && !KD28anim.on) toolLife28anim(Z, dt);
  // the head watches the marked target (with a tool out, not mid-swing)
  if (AIM28anim.mark && !KD28anim.on && !r.act) { const m = AIM28anim.mark; const a = clamp(angWrap(Math.atan2(m.x - P.x, m.z - P.z) - P.yaw) - Z.tY, -0.85, 0.85); L28anim.headY += (a - L28anim.headY) * Math.min(1, dt * 8); M28anim.looks++; }
  else L28anim.headY += (0 - L28anim.headY) * Math.min(1, dt * 6);
  Z.hY += L28anim.headY * (SW28anim.A ? 0.4 : 0.7);
  if (KD28anim.on) kdPose28anim(Z, r, dt);
  else if (SW28anim.A && L28anim.grounded && typeof noSink27anim === 'function') noSink27anim(Z); // a crouching swing still keeps the feet on (not in) the ground
  FMS28anim += now28anim() - t0;
}
try {
  applyPZ27anim = function (r, Z) {
    if (L28anim.on && r === P.rig) { L28anim.on = false; try { layer28anim(r, Z); } catch (e) { err28anim(e); } }
    return _applyPZ28anim(r, Z);
  };
  // r27 starts its own swing when weapons7's timer jumps; the swings are this file's now (r27 still counts them)
  const _atk28 = atkType27anim; atkType27anim = function (k, combo, n) { try { const m = move28anim(k, combo, n); if (m && k !== 'rake' && k !== 'jet') return 'r28:' + m; } catch (e) { err28anim(e); } return _atk28(k, combo, n); };
} catch (e) { err28anim(e); }

// ---------- aim: one choice, shown before you swing, a little sticky ----------
const AIM28anim = { tgt: null, tgtT: -9, mark: null, markK: '', ring: null, best: [0, 0], frame: 0, t: 0 };
function aimRef28anim() { // the direction the player means: the stick when moving, else the camera
  const mx = inp.mx || 0, mz = inp.mz || 0, l = Math.hypot(mx, mz);
  if (l >= 0.1 && typeof camState !== 'undefined') { const cy = camState.yaw, fx = Math.sin(cy), fz = Math.cos(cy), rx = -fz, rz = fx; return Math.atan2(fx * -mz + rx * mx, fz * -mz + rz * mx); }
  return typeof camState !== 'undefined' ? camState.yaw : P.yaw;
}
function aimLim28anim() { return IS_TOUCH ? 0.8 : (typeof PAD22 !== 'undefined' && PAD22.on) ? 0.7 : 0.5; }
function pickAim28anim(range, refYaw) {
  let best = null, bs = 1e9; const lim = aimLim28anim(), sticky = AIM28anim.tgt && AIM28anim.t - AIM28anim.tgtT < 1.2 ? AIM28anim.tgt : null;
  const test = (o, x, z, w) => { const dx = x - P.x, dz = z - P.z, d = Math.hypot(dx, dz); if (d > range || d < 0.5) return; const a = Math.abs(angWrap(Math.atan2(dx, dz) - refYaw)); if (a > (o === sticky ? lim * 1.4 : lim)) return;
    let s = a * 6 + d * 0.15 + w; if (o === sticky) s -= 1.6; if (o.mood5 === 'fight') s -= 0.8; if (s < bs) { bs = s; best = o; } };
  for (const p of PEDS) if (p.down <= 0 && p.rig.root.visible) test(p, p.x, p.z, p.frz7 > 0 ? 2 : 0);
  try { for (const c of allCars7()) if (!c.dead5) test(c, c.x, c.z, 1); } catch (e) { }
  return best;
}
const _aim28anim = aim7;
try {
  aim7 = function (range) {
    try {
      const moving = Math.hypot(inp.mx || 0, inp.mz || 0) >= 0.1, ref = aimRef28anim();
      const o = pickAim28anim(range, ref); M28anim.aims++;
      if (o) { if (o === AIM28anim.tgt) M28anim.sticky++; AIM28anim.tgt = o; AIM28anim.tgtT = AIM28anim.t; M28anim.aimHits++; P.yaw = Math.atan2(o.x - P.x, o.z - P.z); AIM28anim.best[0] = o.x; AIM28anim.best[1] = o.z; return AIM28anim.best; }
      if (!moving) P.yaw = lerpAng(P.yaw, ref, 0.85);
      return null;
    } catch (e) { err28anim(e); return _aim28anim(range); }
  };
} catch (e) { err28anim(e); }
function aimRange28anim(k, d) {
  if (!d) return 0; if (d.kind === 'melee') return d.reach + 2.5; if (d.kind === 'snake') return d.reach; if (d.kind === 'flash') return 10; if (d.kind === 'jet') return 11;
  if (d.kind === 'throw' || d.kind === 'shoot') return 22; return 0;
}
function markTick28anim(dt) {
  const A = AIM28anim; A.t += dt;
  const k = typeof w7 === 'function' ? w7().cur : 'fists', d = typeof WPN7 !== 'undefined' ? WPN7[k] : null;
  const on = P.onFoot && mode === 'play' && !KD28anim.on && !(typeof IN7 !== 'undefined' && IN7.room) && d && k !== 'fists' && d.kind !== 'spin' && !(d.ammo && ammoOf7(k) <= 0);
  if (!on) { A.mark = null; if (A.ring) A.ring.visible = false; return; }
  if ((A.frame++ % 3) === 0) { const o = pickAim28anim(aimRange28anim(k, d), aimRef28anim()); if (o !== A.mark) { A.mark = o; if (o) M28anim.marks++; } A.markK = k; }
  const m = A.mark; if (!m || (m.down > 0) || m.dead5) { A.mark = null; if (A.ring) A.ring.visible = false; return; }
  if (!A.ring) { A.ring = new THREE.Mesh(new THREE.RingGeometry(0.62, 0.8, 24), new THREE.MeshBasicMaterial({ color: 0xffd23a, transparent: true, opacity: 0.7, depthWrite: false, side: THREE.DoubleSide })); A.ring.rotation.x = -Math.PI / 2; A.ring.renderOrder = 3; A.ring.userData.noOutline = true; fx7Root.add(A.ring); }
  const isCar = !m.rig, s = (isCar ? 2.4 : 1) * (1 + Math.sin(A.t * 7) * 0.06);
  let gy = 0; try { gy = Math.max(typeof gH21 === 'function' ? gH21(m.x, m.z) : 0, typeof walkH23 === 'function' ? walkH23(m.x, m.z) : 0); } catch (e) { }
  A.ring.visible = true; A.ring.position.set(m.x, gy + 0.06, m.z); A.ring.scale.set(s, s, s); A.ring.rotation.z = A.t * 1.5; A.ring.material.color.setHex(d.col || 0xffd23a); M28anim.markFrames++;
}

// ---------- effects (pooled, cartoon) ----------
const FX28anim = { parts: null, n: 0, rings: null, mats: null, wob: [], trail: null };
const FXCOL28anim = [0xffe14a, 0xff9a2a, 0xffffff, 0x6ec8ff, 0x7dff5a, 0xff7ad8, 0x9a8060];
function fxInit28anim() {
  if (FX28anim.parts) return;
  FX28anim.mats = FXCOL28anim.map(c => new THREE.MeshBasicMaterial({ color: c }));
  FX28anim.parts = []; for (let i = 0; i < 44; i++) { const m = new THREE.Mesh(geoBox, FX28anim.mats[0]); m.visible = false; m.userData.noOutline = true; fx7Root.add(m); FX28anim.parts.push({ m, t: 0, life: 0, vx: 0, vy: 0, vz: 0, s: 0, g: 0, on: false }); }
  const rg = new THREE.RingGeometry(0.75, 1, 28); FX28anim.rings = []; for (let i = 0; i < 6; i++) { const m = new THREE.Mesh(rg, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.8, depthWrite: false, side: THREE.DoubleSide })); m.visible = false; m.renderOrder = 4; m.userData.noOutline = true; fx7Root.add(m); FX28anim.rings.push({ m, t: 0, life: 0, s0: 0, s1: 0, face: false, on: false }); }
}
function spark28anim(x, y, z, ci, n, spd, up, life, size, grav) {
  fxInit28anim(); const P0 = FX28anim.parts;
  for (let k = 0; k < n; k++) {
    let p = null; for (let i = 0; i < P0.length; i++) { const q = P0[(FX28anim.n + i) % P0.length]; if (!q.on) { p = q; FX28anim.n = (FX28anim.n + i + 1) % P0.length; break; } }
    if (!p) { p = P0[FX28anim.n]; FX28anim.n = (FX28anim.n + 1) % P0.length; }
    const a = Math.random() * 6.283, u = 0.35 + Math.random() * 0.65;
    p.on = true; p.t = 0; p.life = life * (0.7 + Math.random() * 0.5); p.vx = Math.cos(a) * spd * u; p.vz = Math.sin(a) * spd * u; p.vy = up * (0.5 + Math.random() * 0.7); p.s = size * (0.7 + Math.random() * 0.6); p.g = grav;
    p.m.material = FX28anim.mats[ci]; p.m.geometry = ci === 6 || ci === 3 ? geoSph : geoBox; p.m.position.set(x, y, z); p.m.scale.setScalar(p.s); p.m.visible = true;
  }
  M28anim.sparks += n;
}
function ring28anim(x, y, z, col, s0, s1, life, face) {
  fxInit28anim(); let r = FX28anim.rings.find(q => !q.on) || FX28anim.rings.reduce((a, b) => a.t / a.life > b.t / b.life ? a : b);
  r.on = true; r.t = 0; r.life = life; r.s0 = s0; r.s1 = s1; r.face = !!face; r.m.position.set(x, y, z); r.m.material.color.setHex(col); r.m.material.opacity = 0.85; r.m.visible = true;
  if (!face) { r.m.rotation.set(-Math.PI / 2, 0, 0); } M28anim.rings++;
}
function wobble28anim(p, amt) {
  if (!p || !p.rig || !p.rig.root) return; const W = FX28anim.wob; let e = W.find(q => q.p === p);
  if (!e) { if (W.length >= 8) { const o = W.shift(); o.p.rig.root.scale.set(o.s, o.s, o.s); } e = { p, s: p.rig.root.scale.y, t: 0, a: amt }; W.push(e); } else { e.t = 0; e.a = Math.max(e.a, amt); }
  M28anim.wobbles++;
}
function fxTick28anim(dt) {
  const F = FX28anim;
  if (F.parts) for (let i = 0; i < F.parts.length; i++) { const p = F.parts[i]; if (!p.on) continue; p.t += dt; const k = p.t / p.life; if (k >= 1) { p.on = false; p.m.visible = false; continue; }
    p.vy += p.g * dt; const m = p.m.position; m.x += p.vx * dt; m.y = Math.max(0.03, m.y + p.vy * dt); m.z += p.vz * dt; p.m.scale.setScalar(p.s * (1 - k * k)); }
  if (F.rings) for (let i = 0; i < F.rings.length; i++) { const r = F.rings[i]; if (!r.on) continue; r.t += dt; const k = r.t / r.life; if (k >= 1) { r.on = false; r.m.visible = false; continue; }
    const s = r.s0 + (r.s1 - r.s0) * eo28anim(k); r.m.scale.set(s, s, s); r.m.material.opacity = 0.85 * (1 - k); if (r.face && typeof camera !== 'undefined') r.m.quaternion.copy(camera.quaternion); }
  for (let i = F.wob.length - 1; i >= 0; i--) { const e = F.wob[i]; e.t += dt; const k = e.t / 0.42; const root = e.p.rig && e.p.rig.root;
    if (!root || k >= 1) { if (root) root.scale.set(e.s, e.s, e.s); F.wob.splice(i, 1); continue; }
    const a = e.a * Math.sin(k * Math.PI * 3.2) * (1 - k); root.scale.set(e.s * (1 + a * 0.6), e.s * (1 - a), e.s * (1 + a * 0.6)); }
}
// what each tool does to what it hits (on top of weapons7's own knockback, words and puffs)
function hitFx28anim(kind, x, z, fx, fz, o) {
  const k = typeof w7 === 'function' ? w7().cur : '', px = (P.x + x) / 2, pz = (P.z + z) / 2;
  if (kind === 'ped') {
    wobble28anim(o, k === 'wrench' ? 0.38 : k === 'skillet' ? 0.32 : 0.24);
    if (k === 'wrench') { ring28anim(x, 1.4, z, 0xffffff, 0.4, 2.4, 0.3, true); spark28anim(x, 1.6, z, 0, 8, 6, 5, 0.45, 0.16, -14); }
    else if (k === 'skillet') { ring28anim(x, 1.7, z, 0xfff4c0, 0.3, 2.8, 0.32, true); ring28anim(x, 1.7, z, 0xffffff, 0.2, 1.6, 0.22, true); spark28anim(x, 2.2, z, 0, 6, 3, 4, 0.6, 0.18, -6); }
    else if (k === 'plunger') { ring28anim(x, 1.3, z, 0xff6080, 0.3, 1.5, 0.26, true); spark28anim(x, 1.3, z, 3, 6, 4, 3, 0.4, 0.13, -12); M28anim.splash++; }
    else if (k === 'jet') { spark28anim(x, 1.3, z, 3, 8, 4, 4, 0.45, 0.14, -14); spark28anim(x, 1.3, z, 2, 3, 3, 3, 0.35, 0.1, -14); M28anim.splash++; }
    else if (k === 'cooler') { spark28anim(x, 2.0, z, 0, 3, 2.5, 3, 0.4, 0.12, -8); }
    else if (k === 'selfie') { spark28anim(x, 2.0, z, 2, 4, 2, 2, 0.35, 0.12, -4); }
    else if (k === 'zucchini') { spark28anim(x, 1.2, z, 4, 4, 4, 4, 0.4, 0.14, -14); }
    else spark28anim(x, 1.4, z, 0, 4, 3, 3, 0.35, 0.12, -10);
  } else if (kind === 'car') {
    if (k === 'wrench') { spark28anim(px, 1.0, pz, 1, 12, 7, 6, 0.5, 0.11, -18); spark28anim(px, 1.0, pz, 0, 6, 5, 5, 0.4, 0.09, -18); spark28anim(px, 0.5, pz, 6, 4, 2, 1.5, 0.6, 0.3, -2); ring28anim(px, 1.0, pz, 0xffd080, 0.3, 1.8, 0.22, true); }
    else if (k === 'plunger' || k === 'skillet') { spark28anim(px, 1.0, pz, 0, 5, 4, 4, 0.35, 0.1, -16); ring28anim(px, 1.0, pz, 0xffffff, 0.2, 1.2, 0.18, true); }
    else spark28anim(px, 1.0, pz, 0, 3, 3, 3, 0.3, 0.1, -16);
  }
  if (typeof rumble22 === 'function') try { rumble22(k === 'wrench' ? 0.8 : 0.45, 0.4, k === 'wrench' ? 140 : 80); } catch (e) { }
}
try {
  const _hp28 = hitPed7; hitPed7 = function (p, fx, fz, pow, d) { const r = _hp28.apply(this, arguments); try { if (r) { SW28anim.contact++; hitFx28anim('ped', p.x, p.z, fx, fz, p); } } catch (e) { err28anim(e); } return r; };
  const _hc28 = hitCar7; hitCar7 = function (c, fx, fz, dmg, d) { const live = c && !c.dead5 && c !== car; const r = _hc28.apply(this, arguments); try { if (live) { SW28anim.contact++; hitFx28anim('car', c.x, c.z, fx, fz, c); } } catch (e) { err28anim(e); } return r; };
  const _mh28 = meleeHit7; meleeHit7 = function (d, spin) { const n = _mh28.apply(this, arguments); try { if (n > 0) SW28anim.contact += 1; } catch (e) { } return n; };
  const _pp28 = plungerPull7; plungerPull7 = function () { const n = _pp28.apply(this, arguments); try { ring28anim(P.x, 0.12, P.z, 0x9fd8ff, 0.6, 7, 0.45, false); ring28anim(P.x, 0.14, P.z, 0xffffff, 0.4, 4.5, 0.35, false); spark28anim(P.x + Math.sin(P.yaw) * 1.6, 0.3, P.z + Math.cos(P.yaw) * 1.6, 3, 10, 5, 5, 0.5, 0.14, -14); } catch (e) { err28anim(e); } return n; };
  const _b28 = burst7; burst7 = function (pr) { _b28.apply(this, arguments); try { const c = pr.k === 'zucchini' ? 0x7dff5a : pr.k === 'slushie' ? 0x9fd8ff : 0; if (c) { let gy = 0; try { gy = gH21(pr.x, pr.z); } catch (e) { } ring28anim(pr.x, gy + 0.1, pr.z, c, 0.5, pr.k === 'zucchini' ? 6 : 4, 0.4, false); if (pr.k === 'slushie') spark28anim(pr.x, 0.6, pr.z, 2, 6, 4, 4, 0.5, 0.12, -14); } } catch (e) { err28anim(e); } };
} catch (e) { err28anim(e); }

// ---------- the swoosh trail: the path of the tool's end through the strike ----------
const TR28anim = { mesh: null, pos: null, n: 0, max: 14, age: 0, col: 0, v: null, w: null };
function trailInit28anim() {
  if (TR28anim.mesh) return; const N = TR28anim.max, g = new THREE.BufferGeometry(); TR28anim.pos = new Float32Array(N * 2 * 3);
  g.setAttribute('position', new THREE.BufferAttribute(TR28anim.pos, 3)); const idx = []; for (let i = 0; i < N - 1; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } g.setIndex(idx);
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.7, depthWrite: false, side: THREE.DoubleSide })); m.frustumCulled = false; m.visible = false; m.renderOrder = 5; m.userData.noOutline = true;
  fx7Root.add(m); TR28anim.mesh = m; TR28anim.v = new THREE.Vector3(); TR28anim.w = new THREE.Vector3();
}
function trailPush28anim(k) { // record the tool's end (and a point nearer the hand) where it is now
  const T = TIP28anim[k]; if (!T || !W7.mesh) return; trailInit28anim(); const R = TR28anim, N = R.max;
  W7.mesh.updateWorldMatrix(true, false); R.v.set(T[0], T[1], T[2] || 0); R.v.z = 0; R.v.applyMatrix4(W7.mesh.matrixWorld); R.w.set(T[0] * T[2], T[1] * T[2], 0).applyMatrix4(W7.mesh.matrixWorld);
  if (R.n >= N) { R.pos.copyWithin(0, 6); R.n = N - 1; }
  const o = R.n * 6; R.pos[o] = R.w.x; R.pos[o + 1] = R.w.y; R.pos[o + 2] = R.w.z; R.pos[o + 3] = R.v.x; R.pos[o + 4] = R.v.y; R.pos[o + 5] = R.v.z; R.n++;
}
function trailShow28anim(dt) {
  const R = TR28anim; if (!R.mesh) return; R.age += dt;
  if (R.n < 2 || R.age > 0.16) { R.mesh.visible = false; if (R.age > 0.16) R.n = 0; return; }
  // taper: older samples pull the outer edge in toward the inner one
  R.mesh.geometry.attributes.position.needsUpdate = true; R.mesh.geometry.setDrawRange(0, (R.n - 1) * 6); R.mesh.material.opacity = 0.75 * (1 - R.age / 0.16); R.mesh.visible = true; M28anim.trailFrames++;
}
// sub-step the strike: pose the arm at in-between moments so the arc is smooth even when it lasts two frames
function trailSample28anim(r, Z, dt) {
  const S = SW28anim, Mv = S.A; if (!Mv || !Mv.trail || !W7.mesh || W7.mesh.parent !== r.armR) return;
  const inStrike = S.ph === 'strike' || (TR28anim.lastPh === 'strike' && S.ph !== 'wind') || (S.ph === 'thru' && S.e < Math.min(0.08, Mv.f * 0.6)) || (Mv.spin && S.ph === 'thru');
  if (!inStrike) return;
  trailInit28anim(); const R = TR28anim; if (R.age > 0.1) { R.n = 0; R.lastPh = ''; R.lastE = 0; } R.age = 0; R.mesh.material.color.setHex(Mv.trail);
  // sub-samples between the last pose and this one (a strike that ended since the last frame is finished first): set the arm and tool, read the end, then restore
  const ph = S.ph, e1 = S.e, aR = r.armR.rotation, tR = r.torso.rotation, hR = r.hips.rotation, tm = W7.mesh.rotation;
  const sx = aR.x, sz = aR.z, ty = tR.y, tx = tR.x, hy = hR.y, mx = tm.x, mz = tm.z;
  const smp = (p, e) => { S.ph = p; S.e = e; aR.x = ch28anim(Mv, 0, PB28anim[0]); aR.z = ch28anim(Mv, 1, PB28anim[1]); tm.x = ch28anim(Mv, 2, PB28anim[2]); tR.y = PB28anim[3] + ch28anim(Mv, 6, 0); tR.x = PB28anim[4] + ch28anim(Mv, 5, 0);
    if (Mv.spin) { let a = 0; if (p === 'strike') a = 0.25 * ei28anim(Math.min(1, e / Mv.s)); else if (p === 'thru') a = 0.25 + 0.75 * eo28anim(Math.min(1, e / Mv.f)); hR.y = PB28anim[5] + Math.PI * 2 * a; }
    trailPush28anim(S.k); };
  if (R.lastPh === 'strike' && ph !== 'strike') for (let i = 1; i <= 3; i++) smp('strike', R.lastE + (Mv.s - R.lastE) * i / 3);
  const e0 = ph === R.lastPh ? R.lastE : 0; for (let i = 1; i <= 3; i++) smp(ph, e0 + (e1 - e0) * i / 3);
  R.lastPh = ph; R.lastE = e1;
  S.ph = ph; S.e = e1; aR.x = sx; aR.z = sz; tR.y = ty; tR.x = tx; hR.y = hy; tm.x = mx; tm.z = mz; M28anim.trails++;
}
const PB28anim = new Float32Array(6); // the base pose (before the swing) of this frame, for the sub-steps

// ---------- the swing's clock, the wind-up that holds back the hit, the buffered press ----------
function canSwing28anim(k, d) {
  if (!d || k === 'fists' || d.kind === 'jet') return false;
  if (typeof IN7 !== 'undefined' && IN7.room) return false;
  if (d.ammo && ammoOf7(k) <= 0) return false;
  return true;
}
function startMove28anim(name, k) {
  const S = SW28anim; S.mv = name; S.A = MOV28anim[name]; S.k = k; S.e = 0; S.windX = 0; S.contact = 0; S.fired = false; S.ph = S.A && S.A.w > 0 ? 'wind' : 'strike'; M28anim.last = name;
}
function begin28anim(k, d, until) { // start a wound-up move; the hit is let through no sooner than 'until' seconds from now
  const S = SW28anim, combo = k === 'plunger' ? (W7.comboT > 0 ? (W7.combo % 3) + 1 : 1) : 0;
  const name = move28anim(k, combo, (S.combo || 0) + 1), Mv = MOV28anim[name];
  if (!Mv) return false; if (!(Mv.w > 0)) { if (until <= 0) S.combo = (S.combo || 0) + 1; return false; }
  S.combo = (S.combo || 0) + 1; startMove28anim(name, k); const extra = Math.max(0, until - (Mv.w + Mv.s + 0.017));
  S.windX = extra; S.pend = Mv.w + Mv.s + 0.017 + extra; S.pendDur = Mv.w + extra; S.pendK = k; M28anim.winds++;
  // turn toward the target during the wind-up, and step in when a melee target is just out of reach
  const ref = aimRef28anim(), o = pickAim28anim(aimRange28anim(k, d), ref), mv = Math.hypot(inp.mx || 0, inp.mz || 0) >= 0.1; S.aimYaw = o ? Math.atan2(o.x - P.x, o.z - P.z) : mv ? NaN : ref; S.lunge = 0;
  if (o && d.kind === 'melee' && o.rig) { const dd = Math.hypot(o.x - P.x, o.z - P.z), want = Math.min(0.9, dd - d.reach * 0.7); if (want > 0.05) { S.lunge = want; S.lungeX = (o.x - P.x) / dd; S.lungeZ = (o.z - P.z) / dd; M28anim.lunges++; } }
  return true;
}
function preFoot28anim(dt) {
  const S = SW28anim, k = w7().cur, d = WPN7[k];
  if (S.buf > 0) S.buf -= dt;
  // a new press
  let press = !!inp.kickP;
  if (press && k !== 'fists' && d && d.kind !== 'jet') {
    if (S.pend > 0 || (W7.cd > 0 && W7.cd < 0.25)) {
      inp.kickP = false; press = false; M28anim.buffered++;
      // the cooldown is nearly over: start winding up now and let the hit land the moment it ends (holding at full wind if needed)
      if (S.pend <= 0 && !S.A && canSwing28anim(k, d) && begin28anim(k, d, W7.cd + 0.02)) { } else S.buf = 0.2;
    }
  }
  if (!press && S.buf > 0 && S.pend <= 0 && W7.cd <= 0 && k !== 'fists' && d && d.kind !== 'jet') { press = true; S.buf = 0; inp.kickP = true; }
  if (press && S.pend <= 0 && W7.cd <= 0 && canSwing28anim(k, d)) { if (begin28anim(k, d, 0)) inp.kickP = false; }
  if (S.pend > 0) {
    if (w7().cur !== S.pendK || !P.onFoot || KD28anim.on || (typeof IN7 !== 'undefined' && IN7.room)) { S.pend = 0; S.buf = 0; if (S.A) { S.ph = 'rec'; S.e = 0; } M28anim.cancels++; }
    else {
      const step = Math.max(0, Math.min(dt, S.pend - S.A.s)); S.pend -= dt;
      if (S.aimYaw === S.aimYaw) P.yaw = lerpAng(P.yaw, S.aimYaw, Math.min(1, dt * 40));
      if (S.lunge > 0) { const ds = S.lunge * step / Math.max(0.01, S.pendDur); const o = { x: P.x + S.lungeX * ds, z: P.z + S.lungeZ * ds }; collideStatic(o, 0.5); P.x = o.x; P.z = o.z; }
      inp.kickP = S.pend <= 0; if (S.pend <= 0) M28anim.fires++;
    }
  }
}
function postFoot28anim(dt) {
  const S = SW28anim, k = w7().cur;
  // the moment weapons7 registered the use: the tool is at its contact pose on this frame
  if (W7.atkT > S.prevAtk + 1e-4 && k !== 'fists') {
    const pre = S.A && (S.ph === 'wind' || S.ph === 'strike') && S.k === k, c = S.contact;
    if (!pre) { const name = move28anim(k, W7.combo, S.combo || 1); if (name) { startMove28anim(name, k); S.contact = c; } }
    if (S.A) { S.fired = true; M28anim.strikes++; if (S.A.spin) M28anim.spins++;
      if (pre || S.A.w > 0) { S.e = 0; if (S.A.h > 0 && (S.A.hAlways || S.contact > 0)) { S.ph = 'hold'; M28anim.holds++; } else S.ph = 'thru'; }
      else { S.ph = 'strike'; S.e = 0; }
      if (S.A.release && W7.mesh) { S.hideT = 0; W7.mesh.visible = false; M28anim.throwsHidden++; } }
  }
  S.prevAtk = W7.atkT;
  if (S.A) {
    const Mv = S.A; S.e += dt;
    if (S.ph === 'wind' && S.e >= Mv.w + (S.windX || 0)) { S.e -= Mv.w + (S.windX || 0); S.ph = 'strike'; }
    if (!S.fired && (S.ph === 'wind' || S.ph === 'strike') && S.pend <= 0 && S.e > Mv.s + 0.12) { S.ph = 'rec'; S.e = 0; } // the press never landed (out of ammo, inside): settle back
    if (S.fired && S.ph === 'strike' && S.e >= Mv.s) { S.e -= Mv.s; if (Mv.h > 0 && (Mv.hAlways || S.contact > 0)) { S.ph = 'hold'; M28anim.holds++; } else S.ph = 'thru'; }
    if (S.ph === 'hold' && S.e >= Mv.h) { S.e -= Mv.h; S.ph = 'thru'; }
    if (S.ph === 'thru' && S.e >= Mv.f) { S.e -= Mv.f; S.ph = 'rec'; }
    if (S.ph === 'rec' && S.e >= Mv.r) { S.A = null; S.mv = null; S.ph = ''; }
    if (!P.onFoot || w7().cur !== S.k) { S.A = null; S.mv = null; S.ph = ''; }
  }
  // a thrown item leaves the hand; the next one pops back in (if there is one)
  if (S.hideT >= 0 && W7.mesh) {
    S.hideT += dt; const back = S.hideT > 0.22, has = ammoOf7(k) > 0;
    if (!back) { W7.mesh.visible = false; }
    else { if (has) { const u = Math.min(1, (S.hideT - 0.22) / 0.14), s = u < 1 ? 0.3 + 0.7 * eo28anim(u) + Math.sin(u * Math.PI) * 0.15 : 1; W7.mesh.visible = true; W7.mesh.scale.setScalar(s); if (u >= 1) { S.hideT = -1; M28anim.popBack++; } }
      else { W7.mesh.visible = false; if (S.hideT > 1) { S.hideT = -1; W7.mesh.visible = true; } } }
  } else if (S.hideT >= 0) S.hideT = -1;
}

// ---------- getting slapped: knocked down and back up ----------
function knock28anim(dx, dz) {
  const K = KD28anim, l = Math.hypot(dx, dz) || 1, ux = dx / l, uz = dz / l;
  K.on = true; K.ph = 'air'; K.t = 0; K.w = 0; K.quick = false; K.vx = ux * 12.8; K.vz = uz * 12.8; K.yaw = Math.atan2(-ux, -uz); K.air = 0;
  // room behind to lie down? (the body is about 1.7 m long lying down); else sit down hard
  let free = true; for (const s of [1.2, 2.1, 2.9]) { if (blockedPt27anim(P.x + ux * s, P.z + uz * s, 0.35)) { free = false; break; } }
  K.sit = !free; if (K.sit) M28anim.knockSit++;
  SW28anim.pend = 0; SW28anim.buf = 0; SW28anim.A = null; SW28anim.ph = ''; M28anim.knocks++;
}
function kdPre28anim(dt) {
  const K = KD28anim; if (!K.on) return;
  if (!P.onFoot || (typeof IN7 !== 'undefined' && IN7.room)) { kdEnd28anim(); return; }
  const anyPress = !!(inp.kickP || inp.jumpP || Math.hypot(inp.mx || 0, inp.mz || 0) > 0.5);
  inp.mx = 0; inp.mz = 0; inp.jumpP = false; inp.kickP = false;
  K.t += dt;
  // slide back (it slows quickly), turn to face the slapper
  const dec = Math.exp(-8 * dt); const sx = K.vx * dt, sz = K.vz * dt; K.vx *= dec; K.vz *= dec;
  if (Math.abs(sx) + Math.abs(sz) > 1e-4) { const o = { x: P.x + sx, z: P.z + sz }; collideStatic(o, 0.5); P.x = o.x; P.z = o.z; }
  if (K.ph === 'air') { P.yaw = lerpAng(P.yaw, K.yaw, Math.min(1, dt * 14)); K.air += dt; if (K.air > 1.2) { K.ph = 'down'; K.t = 0; M28anim.downs++; } }
  else if (K.ph === 'down') { if (anyPress && K.t > 0.2) { K.quick = true; M28anim.quickUp++; } if (K.t > (K.quick ? 0.2 : 0.55) || (K.quick && K.t > 0.2)) { K.ph = 'up'; K.t = 0; } }
  else if (K.ph === 'up' && K.t > 0.42) { kdEnd28anim(); M28anim.getups++; }
}
function kdPost28anim(dt) {
  const K = KD28anim; if (!K.on) return;
  if (K.ph === 'air' && P.ground !== false && K.air > 0.08) { K.ph = 'down'; K.t = 0; M28anim.downs++; if (typeof shake === 'function') shake(0.25); try { spark28anim(P.x, 0.15, P.z, 6, 8, 3, 1.2, 0.5, 0.2, -3); } catch (e) { } }
  // dazed stars over the head while down
  try { const r = P.rig; if (K.ph === 'down' || (K.ph === 'up' && K.t < 0.2)) { if (!K.stars || K.stars.parent !== r.head) { if (K.stars && K.stars.parent) K.stars.parent.remove(K.stars); K.stars = new THREE.Group(); for (let i = 0; i < 3; i++) { const s = new THREE.Mesh(geoSph, new THREE.MeshBasicMaterial({ color: 0xffe040 })); s.scale.setScalar(0.2); s.userData.a = i * 2.09; s.userData.noOutline = true; K.stars.add(s); } r.head.add(K.stars); }
      K.stars.visible = true; const tt = typeof T !== 'undefined' ? T : 0; K.stars.children.forEach(s => { const a = tt * 6 + s.userData.a; s.position.set(Math.cos(a) * 0.55, 0.85, Math.sin(a) * 0.55); }); }
    else if (K.stars) K.stars.visible = false; } catch (e) { err28anim(e); }
}
function kdEnd28anim() { const K = KD28anim; K.imm = 1.6; K.on = false; K.ph = ''; if (K.stars) K.stars.visible = false; }
try {
  const _pm28 = pedMood;
  pedMood = function (p, sp, dt) {
    const px = P.x, pz = P.z, onF = P.onFoot, vy = P.vy, gr = P.ground;
    const r = _pm28.apply(this, arguments);
    // a slap knocks the player down once; while down and for a moment after getting up, more slaps do not chain (no stun-lock)
    try { if (onF && p.slapCd === 1.4 && P.vy === 5 && (P.x !== px || P.z !== pz)) { const dx = P.x - px, dz = P.z - pz; P.x = px; P.z = pz; if (!KD28anim.on && !(KD28anim.imm > 0)) knock28anim(dx, dz); else { P.vy = vy; P.ground = gr; M28anim.slapsShrugged++; } } } catch (e) { err28anim(e); }
    return r;
  };
} catch (e) { err28anim(e); }

// ---------- the held tool and the car: over the shoulder, onto the back, tucked away; drawn again after getting out ----------
const ST28anim = { mode: '', proxy: null, rig: null, k: '', dur: 0, t: 0, slotP: null, slotQ: null, fromP: null, fromQ: null, shown: false, drawT: 0, V: null, Q: null, M: null };
const SLOTY28anim = { skillet: Math.PI / 2 };
function stowSlot28anim(r, g, k) { // where the tool rides on the back (torso space), measured once per stow so nothing pokes through the body
  const torso = r.torso; if (!ST28anim.V) { ST28anim.V = new THREE.Vector3(); ST28anim.Q = new THREE.Quaternion(); ST28anim.M = new THREE.Matrix4(); }
  const oldP = g.parent, pos = g.position.clone(), rot = g.rotation.clone(), sc = g.scale.clone();
  torso.add(g); g.position.set(0.3, 1.02, -0.3); g.rotation.set(0.12, SLOTY28anim[k] || 0, -0.62); g.scale.setScalar(1); g.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(torso.matrixWorld).invert(), v = new THREE.Vector3(); let mz = -1e9, mny = 1e9;
  g.traverse(o => { if (!o.isMesh || !o.geometry) return; if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); const b = o.geometry.boundingBox; for (let i = 0; i < 8; i++) { v.set(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z).applyMatrix4(o.matrixWorld).applyMatrix4(inv); if (v.z > mz) mz = v.z; if (v.y < mny) mny = v.y; } });
  const back = -0.3; if (mz > back) g.position.z -= (mz - back);
  if (mny < -0.55) g.position.y += (-0.55 - mny) * 0.5; // a long tool rides a little higher
  const sp = g.position.clone(), sq = g.quaternion.clone();
  torso.remove(g); if (oldP) oldP.add(g); g.position.copy(pos); g.rotation.copy(rot); g.scale.copy(sc);
  return [sp, sq];
}
function stowStart28anim() {
  const r = P.rig, g = typeof W7 !== 'undefined' ? W7.mesh : null;
  if (!r || !g || g.parent !== r.armR) return;
  try { if (typeof props27anim === 'function') props27anim(r); } catch (e) { } // r27 measures the star's own props now, while the tool is still known as the tool
  stowClear28anim();
  const S = ST28anim; S.proxy = g; S.rig = r; S.k = w7().cur; S.mode = 'pre'; S.t = 0; g.visible = true; g.scale.setScalar(1);
  try { const sl = stowSlot28anim(r, g, S.k); S.slotP = sl[0]; S.slotQ = sl[1]; } catch (e) { err28anim(e); S.slotP = null; }
  if (SW28anim.A) { SW28anim.A = null; SW28anim.ph = ''; } SW28anim.pend = 0; SW28anim.hideT = -1;
}
function stowClear28anim() { const S = ST28anim; if (S.proxy && S.proxy !== (typeof W7 !== 'undefined' && W7.mesh) && S.proxy.parent) S.proxy.parent.remove(S.proxy); S.proxy = null; S.mode = ''; S.rig = null; }
function onBack28anim(S, r) { // move the tool from the hand to the back slot, keeping where it is in the world
  const g = S.proxy; if (!g || !S.slotP) return; r.torso.attach(g); S.fromP = g.position.clone(); S.fromQ = g.quaternion.clone(); S.mode = 'toBack'; S.t2 = 0; M28anim.stowBack++;
}
function stowTick28anim(dt) {
  const S = ST28anim, r = P.rig, A = typeof A27anim !== 'undefined' ? A27anim : null;
  if (!S.mode) return;
  if (!r || S.rig !== r) { stowClear28anim(); return; }
  const g = S.proxy; if (!g) { S.mode = ''; return; }
  const inAnim = A && A.kind === 'in' && A.r === r;
  if (S.mode === 'pre' || S.mode === 'reach' || S.mode === 'toBack' || S.mode === 'back') {
    if (P.onFoot && !inAnim) { // got out again before sitting: draw it from wherever it is
      if (S.mode === 'pre' || S.mode === 'reach') { stowClear28anim(); return; }
      S.mode = 'out'; S.t = 0; M28anim.stowAbort++;
    }
  }
  const tt = inAnim ? A.t : S.t + dt; S.t = tt;
  if (S.mode === 'pre') { if (g.parent !== r.armR) r.armR.add(g); g.visible = true; S.mode = 'reach'; M28anim.stows++; S.rx0 = g.rotation.x;
    S.dur = inAnim ? clamp(A.tw + A.to * 0.6, 0.14, 0.32) : 0.14; }
  if (S.mode === 'reach') { // the arm swings the tool up over the shoulder
    if (g.parent !== r.armR) r.armR.add(g);
    const u = Math.min(1, tt / (S.dur * 0.6)), e = ez28anim(u);
    const a = r.armR.rotation; a.x = lerp(a.x, -3.2, e); a.z = lerp(a.z, -0.15, e);
    const tgt = 3.45 - Math.PI * 2 * Math.round((3.45 - S.rx0) / (Math.PI * 2)); g.rotation.x = lerp(S.rx0, tgt, e); r.head.rotation.y += 0.25 * e;
    if (u >= 1) onBack28anim(S, r);
  }
  if (S.mode === 'toBack' || S.mode === 'back') {
    if (g.parent !== r.torso) r.torso.add(g);
    if (S.mode === 'toBack') { S.t2 += dt * (inAnim && A.fast ? 4 : 1); const u = Math.min(1, S.t2 / Math.max(0.06, S.dur * 0.4)), e = ez28anim(u);
      g.position.lerpVectors(S.fromP, S.slotP, e); g.quaternion.slerpQuaternions(S.fromQ, S.slotQ, e); if (u >= 1) S.mode = 'back';
      if (u < 1) { const a = r.armR.rotation; a.x = lerp(-3.2, a.x, e); a.z = lerp(-0.15, a.z, e); } }
    else { g.position.copy(S.slotP); g.quaternion.copy(S.slotQ); }
    g.visible = true; g.scale.setScalar(1);
    // sitting down: tuck it away (it would be in the seat back)
    if (inAnim && A.t > A.tw + A.to) { const u = clamp((A.t - A.tw - A.to) / (A.ts * 0.45), 0, 1); g.scale.setScalar(Math.max(0.001, 1 - ez28anim(u))); if (u >= 1) { g.visible = false; S.mode = 'tucked'; M28anim.tucks++; } }
    else if (!inAnim && !P.onFoot) { g.visible = false; S.mode = 'tucked'; M28anim.tucks++; }
  }
  if (S.mode === 'tucked') { g.visible = false; if (P.onFoot) { S.mode = 'out'; S.t = 0; } }
  if (S.mode === 'out') { // getting out: it pops back onto the back as you stand, the new one in the hand stays hidden
    const Ao = A && A.kind === 'out' && A.r === r ? A : null; if (g.parent !== r.torso) r.torso.add(g); if (S.slotP) { g.position.copy(S.slotP); g.quaternion.copy(S.slotQ); }
    if (W7.mesh && W7.mesh !== g) W7.mesh.visible = false;
    if (Ao) { const st = Ao.to + Ao.tr * 0.5, u = clamp((Ao.t - st) / 0.12, 0, 1); g.visible = u > 0; g.scale.setScalar(Math.max(0.001, eo28anim(u) + Math.sin(u * Math.PI) * 0.12)); }
    else { g.visible = true; g.scale.setScalar(1); if (P.onFoot) { S.mode = 'draw'; S.drawT = 0; M28anim.draws++; } else { g.visible = false; S.mode = 'tucked'; } }
  }
  if (S.mode === 'draw') { // reach over the shoulder, take it off the back, bring it round to the hold
    if (!P.onFoot) { g.visible = false; S.mode = 'tucked'; return; }
    S.drawT += dt; const D = 0.26, u = Math.min(1, S.drawT / D), m = W7.mesh;
    if (w7().cur !== S.k || !m || m === g) { stowClear28anim(); if (m) m.visible = true; return; }
    const a = r.armR.rotation;
    if (u < 0.45) { const e = ez28anim(u / 0.45); a.x = lerp(a.x, -3.2, e); a.z = lerp(a.z, -0.15, e); m.visible = false; g.visible = true; g.scale.setScalar(1); }
    else { const e = ez28anim((u - 0.45) / 0.55); g.visible = false; m.visible = true; m.scale.setScalar(1);
      const hx = m.rotation.x, tgt = 3.45 - Math.PI * 2 * Math.round((3.45 - hx) / (Math.PI * 2)); m.rotation.x = lerp(tgt, hx, e); a.x = lerp(-3.2, a.x, e); a.z = lerp(-0.15, a.z, e); }
    if (u >= 1) { stowClear28anim(); m.visible = true; M28anim.drawDone++; }
  }
}

// ---------- hooks ----------
const _updateFoot28anim = updateFoot, _enterCar28anim = enterCar, _exitCar28anim = exitCar, _updateCarAnim28anim = updateCarAnim;
try {
  updateFoot = function (dt, t) {
    const t0 = now28anim(); let ok = true; try { if (KD28anim.imm > 0) KD28anim.imm -= dt; kdPre28anim(dt); preFoot28anim(dt); } catch (e) { err28anim(e); ok = false; SW28anim.pend = 0; }
    L28anim.on = ok && !!P.rig; L28anim.dt = dt; FMS28anim += now28anim() - t0;
    try { _updateFoot28anim.apply(this, arguments); } finally { L28anim.on = false; }
    const t1 = now28anim(); if (ok) try { trailAfter28anim(dt); postFoot28anim(dt); kdPost28anim(dt); } catch (e) { err28anim(e); }
    FMS28anim += now28anim() - t1;
  };
  enterCar = function () { try { if (P.onFoot && car && P.rig) { if (KD28anim.on) kdEnd28anim(); stowStart28anim(); } } catch (e) { err28anim(e); } const r = _enterCar28anim.apply(this, arguments); try { if (P.onFoot && ST28anim.mode === 'pre') stowClear28anim(); } catch (e) { err28anim(e); } return r; };
  exitCar = function () { const r = _exitCar28anim.apply(this, arguments); try { if (P.onFoot && ST28anim.proxy && (ST28anim.mode === 'tucked' || ST28anim.mode === 'back' || ST28anim.mode === 'toBack')) { ST28anim.mode = 'out'; ST28anim.t = 0; } } catch (e) { err28anim(e); } return r; };
  updateCarAnim = function (dt) {
    _updateCarAnim28anim.apply(this, arguments);
    const t0 = now28anim(); try { stowTick28anim(dt); markTick28anim(dt); fxTick28anim(dt); trailShow28anim(dt); } catch (e) { err28anim(e); try { stowClear28anim(); } catch (e2) { } }
    const ms = FMS28anim + now28anim() - t0; FMS28anim = 0; M28anim.ms += (ms - M28anim.ms) * 0.05; if (ms > M28anim.msMax) M28anim.msMax = ms; if (ms > 1) M28anim.slow++;
  };
} catch (e) { err28anim(e); }
// the trail is sampled after the pose for this frame is on the rig (inside updateFoot, once r27 has applied it)
function trailAfter28anim(dt) {
  const r = P.rig, S = SW28anim; if (!r || !S.A || !W7.mesh) return;
  const Z = PZ27anim; // the base for the sub-steps: what the hold and gait gave this frame, before the swing
  trailSample28anim(r, Z, dt);
}
// keep the base pose of the frame (before the swing layer changes it) for the trail sub-steps
try { const _sp28 = swingPose28anim; swingPose28anim = function (Z, dt) { PB28anim[0] = Z.aRx; PB28anim[1] = Z.aRz; PB28anim[2] = Z.toolX; PB28anim[3] = Z.tY; PB28anim[4] = Z.tX; PB28anim[5] = Z.hipRY; return _sp28(Z, dt); }; } catch (e) { err28anim(e); }
// lying down: measure once how high the hips sit when the back touches the ground (cartoon heads and vests differ)
function lieMeasure28anim(r) {
  try { const hips = r.hips, inv = new THREE.Matrix4(), v = new THREE.Vector3(); const sx = hips.rotation.x, sy = hips.position.y;
    const keep = [r.legL, r.legR, r.armL, r.armR, r.torso, r.head].map(o => [o, o.rotation.clone(), o.scale.clone()]), hr = hips.rotation.clone();
    r.legL.rotation.set(0, 0, -0.16); r.legR.rotation.set(-0.12, 0, 0.16); r.legL.rotation.x = 0; r.legL.scale.set(1, 1, 1); r.legR.scale.set(1, 1, 1);
    r.armL.rotation.set(-0.35, 0, -1.25); r.armR.rotation.set(-0.35, 0, 1.25); r.torso.rotation.set(0, 0, 0); r.head.rotation.set(0.38, 0, 0);
    hips.rotation.set(-1.5, 0, 0); hips.position.y = 0; r.root.updateMatrixWorld(true);
    inv.copy(r.root.matrixWorld).invert(); let mn = 1e9; hips.traverse(o => { if (!o.isMesh || !o.geometry || !o.geometry.attributes.position || o.userData.isOutline) return; let vis = true; for (let q = o; q && q !== hips; q = q.parent) if (!q.visible || (typeof W7 !== 'undefined' && q === W7.mesh) || q === KD28anim.stars) vis = false; if (!vis) return; const pa = o.geometry.attributes.position, st = Math.max(1, Math.floor(pa.count / 200));
      for (let i = 0; i < pa.count; i += st) { v.fromBufferAttribute(pa, i).applyMatrix4(o.matrixWorld).applyMatrix4(inv); if (v.y < mn) mn = v.y; } });
    hips.rotation.copy(hr); hips.rotation.x = sx; hips.position.y = sy; for (const [o, rr, sc] of keep) { o.rotation.copy(rr); o.scale.copy(sc); } r.root.updateMatrixWorld(true);
    const g = r.root.userData.sc23, k = g ? g.scale.y : 1, gy = g ? g.position.y : 0; // root-space y of the lowest point with hips at 0 -> hips height that puts it on the ground
    void gy; if (isFinite(mn)) LIEY28anim = clamp(-mn / (k || 1) + 0.01, 0.1, 0.6);
  } catch (e) { err28anim(e); }
}
try { const _kd = knock28anim; knock28anim = function (dx, dz) { if (P.rig && P.rig.lie28 !== true) { P.rig.lie28 = true; lieMeasure28anim(P.rig); } return _kd(dx, dz); }; } catch (e) { err28anim(e); }
window.__oj28anim = { M28anim, MOV28anim, SW28anim, KD28anim, ST28anim, AIM28anim, FX28anim, TR28anim, get LIEY() { return LIEY28anim; }, camYaw: () => camState.yaw, knock: (dx, dz) => knock28anim(dx, dz), pick: (range) => pickAim28anim(range, aimRef28anim()), err28anim };

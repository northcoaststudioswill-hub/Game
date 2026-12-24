// ---------------------------------------------------------------- holds: the moves that take two people
// Throw, wall slam, counter, disarm, reversal and takedown each have one man on the other end. This part puts the two of
// them in the same place at the same time: it walks her in to arm's length by the contact frame (holdStep), sets her hands
// on him (gripHands) and gives him a body that answers: held, hauled, thrown and rolling, flat against the wall, reeling
// (vicPose). Damage and the frame it lands on stay in ACTIONS and resolveHit (16); what she does with her own body stays in
// FMOVES/FSPECIAL (08). hitReact (15) calls vicTick after the enemy's own pose each frame, so this has the last word on him.
const HOLD = { counter: .8, disarm: .74, takedown: .62, wallslam: .64, throw: .62 }; // centre to centre at contact, metres, for a man her size
const REV = { reach: 5.2, side: .6, push: 18, carry: .34, stumble: .55 }; // reversal: how far off a charge can be met (13 m/s, so .3 s before he's on her), how far off his line she steps, how fast he leaves and for how long (the wall may have him first), how long he's off balance after
const chargeOf = e => e.chg || (HB && HBS.boss === e ? HBS.chg : null), chargeEnd = e => (e.chg && SAVE.scanner ? 1.2 : .85) + .5; // the running charge (34) and the second it ends on
const hsm = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const hbell = (a, b, c, d, x) => hsm(a, b, x) * (1 - hsm(c, d, x)); // up between a and b, down between c and d
// is this one's charge coming at her?
function chargeAtHer(e) { if (!e.charging) return false; const v = Math.hypot(e.vx, e.vz) || 1, dx = player.x - e.x, dz = player.z - e.z, al = (dx * e.vx + dz * e.vz) / v; return al > .3 && Math.abs(dx * e.vz - dz * e.vx) / v < 1.6; }
// she's committed to a move on this one
function holdStart(p, t, k) { p.hold = null; if (k === 'grapple') return;
  const dx = t.x - p.x, dz = t.z - p.z, d = Math.hypot(dx, dz) || 1, H = p.hold = { k, t, state: p.state, fx: dx / d, fz: dz / d };
  p.vx = p.vz = 0;
  if (k === 'reversal') { const v = Math.hypot(t.vx, t.vz) || 1; H.cx = t.vx / v; H.cz = t.vz / v; // his line; she goes to whichever side of it she's already on, or her left
    const off = (p.x - t.x) * H.cz - (p.z - t.z) * H.cx, lx = Math.cos(p.yaw), lz = -Math.sin(p.yaw), left = lx * H.cz - lz * H.cx > 0 ? 1 : -1;
    let s = Math.abs(off) > .2 ? Math.sign(off) : left; const lat = REV.side * (1 + (t.T.scale || 1)) / 2, free = s => inWalk(p.x + H.cz * (s * lat - off), p.z - H.cx * (s * lat - off), .38);
    if (!free(s) && free(-s)) s = -s; H.off = s * lat; return; }
  t.vic = vicNew(t, k); // from here on he's part of it
  if (k === 'wallslam') { let s = 0; while (s < 1.5 && inWalk(t.x + H.fx * (s + .04), t.z + H.fz * (s + .04), .3)) s += .04; H.x0 = t.x; H.z0 = t.z; H.run = s; } }
// before the blow is checked each frame: close the distance, carry him with her
function holdStep(p, dt) {
  for (const e of enemies) if (e.vic && e.vic.k === 'helped' && e.charging) { e.vx = e.vic.cx * REV.push; e.vz = e.vic.cz * REV.push; } // helped on his way: his own charge would hold him to 13
  const H = p.hold; if (!H) return; const t = H.t, A = ACTIONS[p.state];
  if (!A || p.state !== H.state) { p.hold = null; return; }
  if (p.hitDone) { if (H.k === 'wallslam' && p.st > A.hit + .16) { p.vx = -H.fx * 1.7; p.vz = -H.fz * 1.7; } /* and steps off him */ if (H.k === 'reversal') p.yaw += angDiff(p.yaw, Math.atan2(H.cx, H.cz)) * (1 - Math.exp(-9 * dt)); return; } // she turns to watch him go
  if (!t.alive) { p.hold = null; return; }
  if (H.k === 'reversal') { const dx = t.x - p.x, dz = t.z - p.z, al = -(dx * H.cx + dz * H.cz), v = Math.hypot(t.vx, t.vz), arr = Math.max(0, (al - .34) / Math.max(4, v)), off = (p.x - t.x) * H.cz - (p.z - t.z) * H.cx, need = H.off - off, step = need * Math.min(1, dt / Math.max(dt, arr));
    moveCircle(p, H.cz * step, -H.cx * step, .38); p.yaw += angDiff(p.yaw, Math.atan2(dx, dz)) * (1 - Math.exp(-24 * dt)); p.inv = Math.max(p.inv, .35);
    if (!t.charging) { if (Math.hypot(dx, dz) > 1.6) { p.state = 'idle'; p.special = null; p.hold = null; } return; } // he pulled up short: nothing to help along
    const c = chargeOf(t); if (c) c.t = Math.min(c.t, chargeEnd(t) - .1); // a charge that would have died a stride short of her still gets there
    if (arr > A.hit - p.st) p.st = Math.min(p.st, Math.max(0, A.hit - arr)); return; } // she waits for him: the blow lands as he comes level
  if (t.state === 'windup') t.st = Math.min(t.st, windupOf(t) - .02); // too late to finish that swing
  t.vx = t.vz = 0;
  const D = HOLD[H.k] * (1 + (t.T.scale || 1)) / 2, u = clamp(p.st / A.hit, 0, 1), rem = Math.min(1, dt / Math.max(dt, A.hit * (H.k === 'wallslam' ? .4 : .9) - p.st + dt)); // on him by the contact frame (sooner for the wall: she has to push)
  if (H.k === 'throw') { // drawn in and round to her right as she winds, then across her as her hips come through
    const off = -.7 * hsm(0, .35, u) + .8 * hsm(.4, 1, u), f = facingVec(p.yaw + off), d = lerp(Math.hypot(t.x - p.x, t.z - p.z), D, Math.min(1, dt * 22));
    const nx = p.x + f[0] * d, nz = p.z + f[1] * d; moveCircle(t, (nx - t.x) * Math.min(1, dt * 26), (nz - t.z) * Math.min(1, dt * 26), .3); return; }
  if (H.k === 'wallslam') { const s = H.run * Math.pow(hsm(.2, 1.12, u), 1.15) / Math.pow(hsm(.2, 1.12, 1), 1.15), nx = H.x0 + H.fx * s, nz = H.z0 + H.fz * s; if (inWalk(nx, nz, .28)) { t.x = nx; t.z = nz; } } // driven back, faster and faster
  const dx = t.x - p.x, dz = t.z - p.z, d = Math.hypot(dx, dz) || 1, st = (d - D) * rem; p.yaw = Math.atan2(dx, dz); moveCircle(p, dx / d * st, dz / d * st, .38);
}
// ---- the other body. v: { k: which move, ph: held|after, t: seconds in this phase, u: progress to contact, cur: his pose, th: how far he's tipped }
const vicCopy = c => { const o = {}; for (const k in c) o[k] = Array.isArray(c[k]) ? c[k].slice() : c[k]; return o; };
function vicSet(dst, src) { for (const k in src) { if (Array.isArray(src[k])) for (let i = 0; i < 3; i++) dst[k][i] = src[k][i]; else dst[k] = src[k]; } }
function vicNew(e, k, ph = 'held') { const o = e.vic; return { k, ph, t: 0, u: 0, th: o ? o.th : e.h.tilt.rotation.x, lift: o ? o.lift : 0, step: 0, cur: vicCopy(e.h.cur), r: e.react }; }
// arms, legs and trunk by name; anything left out hangs straight
function vicMake(o) { const p = ZERO(); for (const k in o) p[k] = typeof p[k] === 'number' ? o[k] : Array.isArray(o[k]) ? o[k] : [o[k], 0, 0]; return p; }
const vicMix = (a, b, w) => { const o = {}; for (const k in a) o[k] = Array.isArray(a[k]) ? a[k].map((v, i) => lerp(v, b[k][i], w)) : lerp(a[k], b[k], w); return o; };
const VIC = {
  stand: { lArm: [-.5, 0, .2], rArm: [-.5, 0, -.2], lFore: -1.5, rFore: -1.5, spine: [.12, .1, 0], lLeg: [-.18, 0, .06], rLeg: [.16, 0, -.06], lKnee: .25, rKnee: .3, crouch: .05 },
  reel: { lArm: [.15, 0, .75], rArm: [-.1, 0, -.85], lFore: -.75, rFore: -.6, spine: [-.34, .12, .08], head: [-.4, .1, 0], lLeg: [-.34, 0, .1], rLeg: [.34, 0, -.1], lKnee: .3, rKnee: .5, crouch: .09 },
  fold: { lArm: [-.55, 0, -.12], rArm: [-.55, 0, .12], lFore: -1.5, rFore: -1.5, spine: [.62, 0, 0], head: [.4, 0, 0], lLeg: [-.5, 0, .1], rLeg: [-.1, 0, -.1], lKnee: .7, rKnee: .75, crouch: .16 },
  pitch: { lArm: [-1.0, 0, .55], rArm: [-1.1, 0, -.45], lFore: -.5, rFore: -.5, spine: [.6, 0, .06], head: [-.1, 0, 0], lLeg: [-.6, 0, .06], rLeg: [.4, 0, -.06], lKnee: .75, rKnee: .5, crouch: .13 },
  caught: { lArm: [-.5, 0, .45], rArm: [-1.72, 0, .16], lFore: -1.0, rFore: -.3, spine: [.2, .3, 0], head: [.05, 0, 0], lLeg: [-.4, 0, .06], rLeg: [.24, 0, -.06], lKnee: .42, rKnee: .3, crouch: .08 },
  twisted: { lArm: [.1, 0, .6], rArm: [-1.0, 0, .75], lFore: -.7, rFore: -.15, spine: [.62, .62, -.2], head: [.25, -.3, 0], lLeg: [-.55, 0, .1], rLeg: [.05, 0, -.14], lKnee: .85, rKnee: .7, crouch: .2 },
  swing: { lArm: [-.3, 0, .4], rArm: [-1.9, 0, -.15], lFore: -1.1, rFore: -.6, spine: [.14, .25, 0], head: [.05, 0, 0], lLeg: [-.4, 0, .06], rLeg: [.24, 0, -.06], lKnee: .4, rKnee: .3, crouch: .07 },
  driven: { lArm: [-1.15, 0, .35], rArm: [-1.15, 0, -.35], lFore: -.9, rFore: -.9, spine: [.1, 0, 0], head: [.25, 0, 0], lLeg: [-.5, 0, .1], rLeg: [-.3, 0, -.1], lKnee: .25, rKnee: .5, crouch: .08 },
  splat: { lArm: [.18, 0, 1.0], rArm: [.18, 0, -1.0], lFore: -.45, rFore: -.45, spine: [-.06, 0, 0], head: [-.42, .1, 0], lLeg: [-.16, 0, .14], rLeg: [-.1, 0, -.14], lKnee: .2, rKnee: .2, crouch: .03 },
  slump: { lArm: [.0, 0, .35], rArm: [-.1, 0, -.3], lFore: -.35, rFore: -.5, spine: [.2, .05, .1], head: [.55, -.15, .12], lLeg: [-.85, 0, .16], rLeg: [-.7, 0, -.16], lKnee: 1.15, rKnee: 1.05, crouch: .24 },
  hauled: { lArm: [-1.3, 0, .2], rArm: [-1.2, 0, -.05], lFore: -.7, rFore: -.6, spine: [.3, .1, -.2], head: [.2, 0, 0], lLeg: [-.35, 0, .2], rLeg: [.1, 0, .1], lKnee: .4, rKnee: .7, crouch: .05 },
  flung: { lArm: [-1.55, 0, .7], rArm: [-1.35, 0, -.8], lFore: -.5, rFore: -.35, spine: [.35, 0, 0], head: [.45, 0, 0], lLeg: [-1.05, 0, .2], rLeg: [-.6, 0, -.16], lKnee: .55, rKnee: .7, crouch: 0 },
  tuck: { lArm: [-1.0, 0, .3], rArm: [-1.0, 0, -.3], lFore: -1.7, rFore: -1.7, spine: [1.25, 0, 0], head: [.8, 0, 0], lLeg: [-2.0, 0, .1], rLeg: [-1.85, 0, -.1], lKnee: 2.2, rKnee: 2.1, crouch: .35 },
  low: { lArm: [-.5, 0, .3], rArm: [-.75, 0, -.25], lFore: -.5, rFore: -.5, spine: [.7, 0, 0], head: [-.1, 0, 0], lLeg: [-1.2, 0, .12], rLeg: [-.4, 0, -.12], lKnee: 1.35, rKnee: 1.45, crouch: .3 },
  buckle: { lArm: [-.7, 0, .5], rArm: [-.35, 0, -.8], lFore: -.7, rFore: -.8, spine: [.34, .1, .3], head: [.12, 0, -.2], lLeg: [-.2, 0, .3], rLeg: [-.35, 0, -.05], lKnee: 1.05, rKnee: .5, crouch: .17 }, // the leg goes from under him
  spun: { lArm: [-.2, 0, .6], rArm: [.35, 0, -.7], lFore: -.9, rFore: -.5, spine: [.1, .85, .16], head: [.05, .7, .2], lLeg: [-.3, 0, .12], rLeg: [.3, 0, -.14], lKnee: .35, rKnee: .6, crouch: .1 }, // turned half round by it
  bowed: { lArm: [-1.25, 0, .3], rArm: [-1.25, 0, -.3], lFore: -.8, rFore: -.8, spine: [.5, 0, 0], head: [.2, 0, 0], lLeg: [-.1, 0, .12], rLeg: [.1, 0, -.12], lKnee: .3, rKnee: .3, crouch: .08 },
};
for (const k in VIC) VIC[k] = vicMake(VIC[k]);
VIC.spunL = vicMake({ lArm: [.35, 0, .7], rArm: [-.2, 0, -.6], lFore: -.5, rFore: -.9, spine: [.1, -.85, -.16], head: [.05, -.7, -.2], lLeg: [.3, 0, .14], rLeg: [-.3, 0, -.12], lKnee: .6, rKnee: .35, crouch: .1 });
// what he's doing now: sets v.th and v.lift, returns the pose (or null when it's over)
function vicPose(e, v, dt) { const V = VIC, m = vicMix, u = v.u, t = v.t, spd = Math.hypot(e.vx, e.vz), left = .4 - e.st; // left: seconds of stagger still to go
  v.rate = 30; let th = 0, lift = 0, p;
  if (v.ph === 'held') {
    if (v.k === 'throw') { th = -.4 * hsm(.55, 1, u); lift = .16 * hsm(.55, 1, u); p = m(V.driven, V.hauled, hsm(.1, .5, u)); }
    else if (v.k === 'wallslam') { th = -.16 * hbell(.2, .5, .9, 1, u); p = V.driven; }
    else if (v.k === 'kneeface' || v.k === 'dropelbow') { v.rate = 26; p = m(V.reel, V.fold, hsm(.2, .85, u)); }
    else if (v.k === 'reap') { v.rate = 24; th = -.3 * hsm(.7, 1, u); p = m(V.caught, V.reel, hsm(.3, .9, u)); }
    else if (v.k === 'takedown') { v.rate = 22; th = -.12 * hsm(.8, 1, u); p = m(V.reel, V.bowed, hsm(.45, .95, u)); }
    else p = v.k === 'disarm' ? V.caught : V.swing;
    v.thR = 30; }
  else if (v.k === 'throw') { // off his feet and away on his back; when he comes down he goes over his shoulders and up into a crouch
    if (v.land === undefined && (t > .5 || t > .12 && e.y <= .01)) v.land = t;
    if (v.land === undefined) { th = -1.35 * hsm(0, .2, t) - .4 * (1 - hsm(0, .2, t)); lift = .16 * (1 - hsm(0, .2, t)); p = V.flung; }
    else { const r = (t - v.land) / .36; if (r > 1 && (left < .02 || r > 2)) return null; th = -lerp(1.35, Math.PI * 2, clamp(r, 0, 1)); p = r < .55 ? m(V.flung, V.tuck, hsm(0, .3, r)) : m(m(V.tuck, V.low, hsm(.55, .95, r)), V.stand, hsm(1.05, 1.9, r)); }
    v.thR = 0; }
  else if (v.k === 'wallslam') { if (left < .02) return null; // the wall holds him up, then it doesn't; he gets his legs back at the end
    p = m(m(V.splat, V.slump, hsm(.14, .5, t)), V.stand, 1 - hsm(.05, .42, left)); v.rate = t < .14 ? 45 : 14; v.thR = 30; }
  else if (v.k === 'disarm') { if (left < .02) return null; // hauled down by the wrist, then loose and stumbling
    p = m(m(V.twisted, m(V.stand, V.reel, .4), hsm(.2, .45, t)), V.stand, 1 - hsm(.05, .4, left)); v.rate = t < .2 ? 26 : 13; v.thR = 20; }
  else if (v.k === 'helped') { const run = e.charging || t < .06; if (!run && !v.over) v.over = t; // pitched forward and running to stay under it, then the stumble
    if (!run && (left < .02 || e.state !== 'stagger')) return null;
    if (run) { v.step += dt * 21; const s = Math.sin(v.step), c = Math.cos(v.step); p = vicCopy(V.pitch); p.lLeg[0] = -.35 - .8 * s; p.rLeg[0] = -.35 + .8 * s; p.lKnee[0] = .6 + .6 * c; p.rKnee[0] = .6 - .6 * c; p.lArm = [-.9 + 1.1 * s, 0, .8]; p.rArm = [-.9 - 1.1 * s, 0, -.8]; th = .16; }
    else p = m(m(V.pitch, V.low, hsm(0, .2, t - v.over)), V.stand, 1 - hsm(.03, .32, left));
    v.rate = 22; v.thR = 16; }
  else { if (left < .02 || e.state !== 'stagger') return null; // everything else that rocks him: back if it came from the front, forward if it came from behind, folded if it went in low
    const A = v.part === 'mid' ? V.fold : v.part === 'leg' ? V.buckle : v.part === 'turn' ? (v.side > 0 ? V.spun : V.spunL) : v.fwd > .3 ? V.pitch : V.reel, w = v.w * hsm(0, .05, t) * (1 - .5 * hsm(.18, .6, t)); p = m(V.stand, A, w * hsm(.0, .3, left)); v.rate = t < .1 ? 34 : 15; v.thR = 18; lift = 0;
    if (v.k === 'counter') { const c = 1 - hsm(.12, .4, t); p.head[0] -= .3 * c; p.spine[0] -= .12 * c; } }
  if (v.ph === 'after' && !['throw', 'helped'].includes(v.k) && spd > .8 && e.y < .1) { // his feet go with him: short quick steps the way he's being sent
    v.step += dt * (6 + spd * 2.2); const a = Math.min(.55, .12 + spd * .08), s = Math.sin(v.step), c = Math.cos(v.step), g = (v.fwd > 0 ? 1 : -1); p.lLeg[0] += a * s * g; p.rLeg[0] -= a * s * g; p.lKnee[0] += Math.max(0, c) * a; p.rKnee[0] += Math.max(0, -c) * a; }
  v.th = v.thR ? damp(v.th, th, v.thR, dt) : th; v.lift = lift;
  return p; }
// lay the figure so that its lowest point is on the floor (or at y), however it's tipped; tipping goes round the hips
// points on a body and how far each stands off its joint (model units): enough to keep a lying or falling figure on the deck
const BODYPTS = [['head', .13], ['chest', .15], ['spine', .14], ['hips', .13], ['lKnee', .07], ['rKnee', .07], ['lAnkle', .07], ['rAnkle', .07], ['lToe', .04], ['rToe', .04], ['lFore', .06], ['rFore', .06], ['lWrist', .05], ['rWrist', .05]];
function bodyOnFloor(h, th, y) { const hh = FIG.hip - h.cur.crouch; h.tilt.rotation.x = th; h.tilt.position.set(0, 0, 0); h.tilt.position.z = -hh * Math.sin(th); h.root.updateMatrixWorld(true);
  let lo = 9; for (const [k, r] of BODYPTS) { const o = h.parts[k]; if (!o) continue; o.getWorldPosition(_hA); const b = _hA.y - (k.endsWith('Ankle') ? .085 : r) * h.scale; if (b < lo) lo = b; }
  h.tilt.position.y = (y - lo) / h.scale; }
const _hA = new THREE.Vector3(), _hB = new THREE.Vector3(), _hC = new THREE.Vector3(), _hT = new THREE.Vector3(), _hQ = new THREE.Quaternion(), _hR = new THREE.Quaternion(), _hI = new THREE.Quaternion();
function vicEnd(e) { e.vic = null; if (Math.abs(e.h.tilt.rotation.x) > Math.PI) e.h.tilt.rotation.x += Math.PI * 2; e.h.tilt.position.set(0, 0, 0); }
// after his own pose each frame (from hitReact, 15)
function vicTick(e, dt) { const P = player, H = P.hold, mine = H && H.t === e && P.state === H.state; let v = e.vic;
  if (!e.alive) { if (v) e.vic = null; if (mine) gripHands(P, e, P.hitDone ? (P.st - ACTIONS[P.state].hit) : 0, 1, P.hitDone); return; }
  if (v && v.ph === 'held') { if (!mine) { vicEnd(e); v = null; } // she was knocked off it
    else if (P.hitDone) { v = e.vic = Object.assign(vicNew(e, v.k, 'after'), { cur: v.cur, th: v.th, lift: v.lift, r: e.react, w: 1, part: '', fwd: -1 }); } }
  if (mine && H.k === 'reversal' && P.hitDone && !H.sent) { H.sent = true; const c = chargeOf(e); if (c) c.t = Math.min(c.t, chargeEnd(e) - REV.carry); v = e.vic = Object.assign(vicNew(e, 'helped', 'after'), { cx: H.cx, cz: H.cz }); }
  if (v && v.k === 'helped' && !e.charging && !v.over && (e.state === 'idle' || e.state === 'windup' && e.st < .06) && v.t > .06) { e.state = 'stagger'; e.st = .4 - REV.stumble; } // nothing in the way: he runs himself out and has to find his feet
  if (e.state === 'stagger' && e.react && (!v || v.ph === 'after' && v.r !== e.react && !(v.k === 'throw' && v.land === undefined && e.react.part !== 'wall'))) { // a fresh blow
    const s = Math.hypot(e.vx, e.vz) || 1, wall = e.react.part === 'wall', th = v ? v.th : 0; v = e.vic = Object.assign(vicNew(e, wall ? 'wallslam' : 'reel', 'after'), v ? { cur: v.cur, th } : {}, { w: .45 + .55 * e.react.w, part: e.react.part, side: e.react.side, fwd: (e.vx * Math.sin(e.yaw) + e.vz * Math.cos(e.yaw)) / s, r: e.react }); if (v.th < -Math.PI) v.th += Math.PI * 2; }
  if (!v) return;
  if (e.state === 'float') { vicEnd(e); return; }
  v.t += dt; v.u = v.ph === 'held' ? clamp(P.st / ACTIONS[P.state].hit, 0, 1) : 1;
  const p = vicPose(e, v, dt); if (!p) { vicSet(e.h.cur, v.cur); vicEnd(e); return; }
  vicSet(e.h.cur, v.cur); e.h.pose(poseDetail(p, { state: 'hit', t: G.t + e.x, weapon: !e.disarmed && (e.T.weapon || 'none') !== 'none' }), v.rate, dt); v.cur = vicCopy(e.h.cur);
  if (v.k === 'helped') { e.yaw = Math.atan2(v.cx, v.cz); e.h.root.rotation.y = e.yaw; }
  bodyOnFloor(e.h, v.th, e.y + v.lift);
  if (mine) gripHands(P, e, v.t, v.u, v.ph === 'after'); }
// ---- her hands on him. Two bones to a point on his body: the shoulder and elbow the pose chose stay, the hand goes where it should.
// Each entry: her hand, the joint of his it goes to, the place on it, and how much of it is hers to move (u: progress to contact, a: seconds after)
const GRIPS = {
  counter: [['r', 'head', [0, -.03, .13], (u, a) => a < 0 ? hsm(.55, 1, u) : 1 - hsm(.05, .16, a)], ['l', 'rFore', [0, -.1, .02], (u, a) => a < 0 ? .85 * hsm(.2, .8, u) : .85 * (1 - hsm(.02, .12, a))]],
  disarm: [['l', 'rFore', [0, -.1, .03], (u, a) => a < 0 ? hsm(.15, .85, u) : 1 - hsm(.16, .3, a)], ['r', 'rWrist', [0, -.02, .03], (u, a) => a < 0 ? hsm(.25, .95, u) : 1 - hsm(.2, .34, a)]],
  throw: [['l', 'rArm', [0, -.17, .05], (u, a) => a < 0 ? hsm(.05, .4, u) : 1 - hsm(.02, .12, a)], ['r', 'chest', [.07, .09, .17], (u, a) => a < 0 ? hsm(.05, .45, u) : 1 - hsm(.04, .16, a)]],
  wallslam: [['l', 'chest', [-.05, .15, .17], (u, a) => a < 0 ? hsm(.05, .35, u) : 1 - hsm(.16, .3, a)], ['r', 'chest', [.11, .02, .17], (u, a) => a < 0 ? hsm(.05, .35, u) : 1 - hsm(.16, .3, a)]],
  takedown: [['l', 'spine', [-.17, .02, -.02], (u, a) => a < 0 ? hsm(.5, .95, u) : 1 - hsm(.06, .2, a)], ['r', 'spine', [.17, .02, -.02], (u, a) => a < 0 ? hsm(.5, .95, u) : 1 - hsm(.06, .2, a)]],
  reversal: [['l', 'near', [0, -.06, -.08], (u, a) => a < 0 ? hsm(.4, .9, u) : 1 - hsm(.03, .1, a)], ['r', 'chest', [0, .08, -.16], (u, a) => a < 0 ? hsm(.4, .9, u) : 1 - hsm(.04, .12, a)]],
};
const GRIP_RD = { head: 'head', chest: 'chest', spine: 'pel' };
function gripHands(p, e, a, u, after) { const H = p.hold, L = H && GRIPS[H.k]; if (!L) return; const h = p.h, E = e.h, rd = E.rd && E.rd.on ? E.rd.R : null; h.root.updateMatrixWorld(true); H.gap = [9, 9];
  L.forEach(([side, joint, at, wt], i) => { const w = wt(u, after ? a : -1); if (w <= .01) return;
    if (rd) { const q = rd[GRIP_RD[joint] || 'chest']; _hT.copy(q.p); _hB.set(H.fz, 0, -H.fx).multiplyScalar(side === 'l' ? .16 : -.16); _hT.add(_hB); }
    else { let j = joint; if (j === 'near') { E.parts.lArm.getWorldPosition(_hA); E.parts.rArm.getWorldPosition(_hB); const c = h.root.position; j = _hA.distanceToSquared(c) < _hB.distanceToSquared(c) ? 'lArm' : 'rArm'; }
      E.parts[j].localToWorld(_hT.set(at[0], at[1], at[2])); }
    H.gap[i] = armTo(h, side, _hT, w); }); }
function armTo(h, side, T, w) { const A = h.parts[side + 'Arm'], F = h.parts[side + 'Fore'], W = h.parts[side + 'Wrist'], l1 = Math.abs(F.position.y) * h.scale, l2 = Math.abs(W.position.y) * h.scale;
  A.getWorldPosition(_hA); const d = clamp(_hA.distanceTo(T), Math.abs(l1 - l2) + .06, (l1 + l2) * .995), bend = Math.PI - Math.acos(clamp((l1 * l1 + l2 * l2 - d * d) / (2 * l1 * l2), -1, 1));
  F.rotation.set(lerp(F.rotation.x, -bend, w), F.rotation.y * (1 - w), F.rotation.z * (1 - w)); A.updateMatrixWorld(true);
  W.getWorldPosition(_hB).sub(_hA).normalize(); _hC.subVectors(T, _hA).normalize(); _hQ.setFromUnitVectors(_hB, _hC); _hI.identity().slerp(_hQ, w);
  A.getWorldQuaternion(_hR); _hI.multiply(_hR); A.parent.getWorldQuaternion(_hR).invert(); A.quaternion.copy(_hR.multiply(_hI)); A.updateMatrixWorld(true); return W.getWorldPosition(_hB).distanceTo(T); }
// ---- her shoes stay on the deck through every strike and hold: a toe that would go under it flattens, and what's still under lifts her.
// SOLE is where her plain guard keeps the lead shoe, so nothing shifts as a move starts or ends (move both together)
const SOLE = 0;
function shoeBoxes(h) { h.root.updateMatrixWorld(true); const o = {}, inv = new THREE.Matrix4(), M = new THREE.Matrix4(), joints = new Set(Object.values(h.parts));
  for (const k of ['lAnkle', 'rAnkle', 'lToe', 'rToe']) { const J = h.parts[k], b = new THREE.Box3(); inv.copy(J.matrixWorld).invert();
    (function walk(n) { for (const c of n.children) { if (joints.has(c)) continue; if (c.isMesh && c.geometry) { c.updateWorldMatrix(false, false); /* see tmHull, 08b */ c.geometry.computeBoundingBox(); b.union(c.geometry.boundingBox.clone().applyMatrix4(M.multiplyMatrices(inv, c.matrixWorld))); } walk(c); } })(J);
    o[k] = b.isEmpty() ? [] : [b.min.x, b.max.x].flatMap(x => [b.min.z, b.max.z].map(z => new THREE.Vector3(x, b.min.y, z))); }
  return o; }
function shoeLow(h, k) { let lo = 9; for (const c of h.shoes[k]) lo = Math.min(lo, _hA.copy(c).applyMatrix4(h.parts[k].matrixWorld).y); return lo; }
function shoesOnDeck(p) { const h = p.h; if (!h.shoes) h.shoes = shoeBoxes(h); h.root.updateMatrixWorld(true); const F = (p.visY || 0) + SOLE; let under = 0;
  for (const s of ['l', 'r']) { const A = h.parts[s + 'Ankle'], T = s + 'Toe'; let toe = shoeLow(h, T), heel = shoeLow(h, s + 'Ankle');
    if (toe < F && toe < heel) { A.rotation.x -= Math.min(.7, (Math.min(F, heel) - toe) / .2); A.updateMatrixWorld(true); toe = shoeLow(h, T); heel = shoeLow(h, s + 'Ankle'); }
    under = Math.max(under, F - Math.min(toe, heel)); }
  if (under > 0) h.tilt.position.y += under / h.scale; }
// ---- her own get-up starts where the fall left her: flat on her back (or her face), then over onto the knee the pose starts from
const GETLIE = { up: vicMake({ lArm: [-.35, 0, .5], rArm: [-.3, 0, -.45], lFore: -.7, rFore: -.9, spine: [.15, 0, 0], head: [.35, 0, 0], lLeg: [-.55, 0, .12], rLeg: [-.1, 0, -.1], lKnee: .95, rKnee: .2 }), // looking up
  dn: vicMake({ lArm: [-1.5, 0, .55], rArm: [-1.4, 0, -.6], lFore: -1.6, rFore: -1.5, spine: [-.1, 0, 0], head: [-.3, .3, 0], lLeg: [.05, 0, .12], rLeg: [.0, 0, -.12], lKnee: .15, rKnee: .4 }) }; // face down, hands by her shoulders
function getupStart(p, up) { p.fell = up ? -1 : 1; const ch = p.h.rd.R.chest.p, dx = p.x - ch.x, dz = p.z - ch.z; p.yaw = up ? Math.atan2(dx, dz) : Math.atan2(-dx, -dz); // along her own back, whichever way her legs ended up
  p.h.pose(poseDetail(vicCopy(GETLIE[up ? 'up' : 'dn']), { state: 'getup', t: G.t }), 1e4, 1); p.root.rotation.y = p.yaw; p.root.position.set(p.x, 0, p.z); bodyOnFloor(p.h, p.fell * 1.5, 0); }
const GETSIT = vicMake({ lArm: [-.9, 0, .15], rArm: [.55, 0, -.4], lFore: -.9, rFore: -.25, spine: [.42, 0, 0], head: [.15, 0, 0], lLeg: [-2.05, 0, .12], rLeg: [-1.8, 0, -.4], lKnee: 2.05, rKnee: 2.2, lAnkle: -.1, crouch: .1 }); // off her back she sits up first: one foot planted, the other shin tucked, a hand behind her
function getupPose(p, tgt, dt) { const k = clamp(p.st / p.dur, 0, 1), up = p.fell < 0, foe = k > .38 ? nearestEnemy(9) : null;
  if (foe) p.yaw += angDiff(p.yaw, Math.atan2(foe.x - p.x, foe.z - p.z)) * (1 - Math.exp(-8 * dt)); // she comes up facing whoever's nearest
  if (!p.fell || k > .5) return; const L = poseDetail(vicMix(GETLIE[up ? 'up' : 'dn'], GETSIT, up ? hsm(0, .15, k) : 0), { state: 'getup', t: G.t }), W = 1 - (up ? hsm(.2, .4, k) : hsm(.04, .34, k)), wl = up ? W : 1 - hsm(0, .1, k); // off her face the legs come under her before the back lifts
  for (const key in L) if (tgt[key] !== undefined) { const w = /Leg|Knee|Ankle|Toe/.test(key) ? wl : W; if (Array.isArray(L[key])) for (let i = 0; i < 3; i++) tgt[key][i] = lerp(tgt[key][i], L[key][i], w); else tgt[key] = lerp(tgt[key], L[key], w); } }
function getupFloor(p) { const k = clamp(p.st / p.dur, 0, 1); bodyOnFloor(p.h, p.fell < 0 ? -1.5 + 1.2 * hsm(.05, .24, k) + .3 * hsm(.22, .42, k) : (p.fell || 0) * 1.5 * (1 - hsm(.13, .48, k)), 0); }

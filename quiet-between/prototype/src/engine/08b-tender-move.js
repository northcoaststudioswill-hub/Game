// ---------------------------------------------------------------- Tender's movement layer
// Runs after tenderFight, for Tender only (other figures keep the shared poseBase locomotion). Takes the pose and the
// pose state (s: state, speed, phase, t, k, guard, mv, ...) and returns the pose.
// She moves like someone trained, in a heavy suit: short quick steps, knees soft, feet that stay where she puts them.
// The legs are placed, not swung: each foot follows a path over the floor (planted and sweeping back at her speed while
// it carries her, lifted and brought through while it doesn't) and a two-bone solve turns that into hip, knee and ankle.
// The pelvis turns with the swinging leg and drops on that side; the shoulders turn against it; the arms answer the legs;
// the head stays level and looks where she's going. In a fight she doesn't jog with her hands up: she squares up to one
// opponent (tenderFace) and steps and drags in her stance, forward, back or to either side, the foot nearest the way she's going
// first (tmStepTick: each foot is planted at a spot on the floor and stays there until its next step). The skid, the stop, catching her breath, the roll and the vault live here too.
// s.mv comes from tenderMoveTick (37), once a frame: { v: real speed, spr: sprint build 0..1, settle, vk, rolling }.
const TMOVE = {
  step: [.26, .2],           // metres per step = step[0] + step[1] * speed: compact, quick steps
  duty: [.58, .37, .31],      // share of a stride each foot is on the floor: walk, run, flat-out
  lift: [.07, .19, .3],      // how high the swinging foot comes up (m): walk, run, sprint (heel up under her)
  crouch: [.025, .07, .1],   // knees soft: walk, run, sprint (heavy suit, low centre)
  bob: [.022, .03, .04],     // hips: highest mid-stride at a walk, lowest as the foot takes her weight at a run
  lean: [.05, .15, .32],     // trunk pitched into the run
  twist: [.1, .08, .1],      // pelvis turns with the leg that swings
  counter: [.07, .12, .17],  // shoulders turn against it
  arm: [.26, .5, .85],       // arm swing (rad), tied to the stride
  fore: [-.38, -1.38, -1.62],// elbow bend
  sway: .035,                // the pelvis drops on the side that swings
  // guard footwork: step and drag, whichever way she goes. step: metres per shuffle = step[0] + step[1] * speed; air: share of a shuffle each foot is lifted
  // (slow, fast); lift (slow, fast); gap: the second foot goes this share of a shuffle after the first; near: the closest the feet come along the line of
  // travel; crouch (slow, fast); run: above run[0] m/s, going within run[2] rad of where she faces, she runs with her guard up (back to footwork below run[1])
  shuffle: { step: [.15, .17], air: [.38, .52], lift: [.04, .075], gap: .44, near: .07, crouch: [.09, .15], run: [2.7, 2.3, .5], turn: .42, fix: .07 },
  guardPace: .8,             // top speed in a fight when not sprinting, as a share of her running speed (37)
  // squaring up (37, tenderFace): in a fight, below a sprint, her body stays toward one opponent. in/out: metres to take one up and to let him go;
  // dwell: how long her strike has to be aimed at someone else before she turns to him (s); turn, rate: how fast she turns (per s, and at most rad/s);
  // side, back: her pace going sideways and backwards, as a share of going forward; hop: a dodge further round than this from where she faces is a
  // leap back with her guard up, not a roll (rad)
  face: { in: 4.5, out: 6, dwell: .25, turn: 12, rate: 9, side: .94, back: .88, hop: 2 },
  blend: 36,                 // how fast the rig follows the pose while she moves (37); high keeps the feet planted
  lead: 1,                   // the gait runs this share of the rig's lag ahead, so what lands on the rig is on time
  bank: .03, bankMax: .13,   // whole-body lean into turns (37): per (rad/s x m/s), capped
  // the dodge roll, over the right shoulder and down across the back to the left hip. from/to: the share of the dodge spent turning over (37);
  // turn: how far she turns that shoulder into it (rad); tip: how much that side is dropped
  roll: { from: .08, to: .78, turn: .8, tip: .42 },
  // the vault: hips this far over the top (m), never lower than hipMin; feet this far over it; the hand this far in from the near edge and this far out to her left;
  // room: how far before and beyond the cover she takes off and lands (plus ahead seconds of her speed on the way in)
  vault: { hips: .24, hipMin: .8, feet: .16, hand: [.24, .3], room: .73, ahead: .07 },
};
window.TMOVE = TMOVE; // tuning from the console: TMOVE.blend = 30 and so on
const tmS = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const tmScale = () => (typeof player !== 'undefined' && player.h && player.h.scale) || 1.03;
function tenderStep(v) { return TMOVE.step[0] + TMOVE.step[1] * v; }
function tenderStepRate(v) { return v < .04 ? 0 : Math.PI * v / tenderStep(v); } // phase per second: 2π per two steps
// one foot's path. c: this foot's clock (0 = it leaves the floor), air: share of the cycle it's lifted, L: ground covered per
// cycle. z: metres ahead of the hip; y: lift; u: progress through the swing or through the stance
function tmFoot(c, air, L, lift, run) { c -= Math.floor(c); const sw = c < air; let f = 1, y = 0, u;
  if (sw) { u = c / air; const e = run ? Math.pow(u, 1 + .3 * run) : u; f = e * e * (3 - 2 * e); y = lift * Math.sin(Math.PI * Math.pow(u, 1 - .3 * run)); }
  else u = (c - air) / (1 - air);
  return { z: L * (f - c - (.5 - air / 2)), y, sw, u }; }
// hip-knee-ankle from where the ankle should be (z ahead, y up, metres) at this hip drop; pitch tips the foot (+ toe down)
function tmLeg(p, side, z, y, crouch, pitch, toe, lat = 0) { const SC = tmScale(), T = FIG.thigh, S = FIG.shin, ya = FIG.hip - T - S;
  let tz = z / SC, ty = ya + y / SC - (FIG.hip - crouch), d = Math.hypot(tz, ty); const dm = (T + S) * .995; if (d > dm) { tz *= dm / d; ty *= dm / d; d = dm; }
  const knee = Math.PI - Math.acos(clamp((T * T + S * S - d * d) / (2 * T * S), -1, 1)), a = Math.atan2(tz, -ty), b = Math.acos(clamp((T * T + d * d - S * S) / (2 * T * d), -1, 1));
  const L = p[side + 'Leg'], K = p[side + 'Knee']; L[0] = -(a + b); K[0] = knee; L[2] += lat / SC / d; // lat: metres to her left
  p[side + 'Ankle'] = [a + b - knee + pitch, 0, -L[2] * .6]; p[side + 'Toe'] = [toe, 0, 0]; }
// the hips can't sit higher than a planted foot can reach
function tmReach(z, y) { const SC = tmScale(), T = FIG.thigh, S = FIG.shin, ya = FIG.hip - T - S, dm = (T + S) * .985, zz = Math.min(Math.abs(z / SC), dm * .97);
  return FIG.hip - (ya + y / SC + Math.sqrt(dm * dm - zz * zz)); }
// shoulders follow the arms (as poseDetail does), the neck carries some of the head
function tmFinish(p) { p.lClav = [0, 0, Math.max(0, -p.lArm[0] - 1.5) * .3 + Math.max(0, p.lArm[2] - .8) * .2]; p.rClav = [0, 0, -Math.max(0, -p.rArm[0] - 1.5) * .3 - Math.max(0, -p.rArm[2] - .8) * .2];
  p.neck = [p.head[0] * .35, p.head[1] * .35, p.head[2] * .3]; }
const tmMixLeg = (p, side, q, w) => { for (const k of ['Leg', 'Knee', 'Ankle', 'Toe']) for (let i = 0; i < 3; i++) p[side + k][i] = lerp(p[side + k][i], q[side + k][i], w); };

function tenderMove(p, s) { const st = s.state;
  if (st === 'charging' && s.mv && s.mv.feet && s.mv.feet.on) return tmStepLegs(p, s, s.mv); // walking a loaded heavy forward
  if (st === 'charging' && ((s.mv || {}).v || 0) > .04) { const q = JSON.parse(JSON.stringify(p)); tmGait(q, { ...s, guard: true }, s.mv); // nobody near, so no placed feet: her walk under the cocked shoulder
    p.spine[1] += p.hips[1] - q.hips[1]; for (const k of ['hips', 'lLeg', 'rLeg', 'lKnee', 'rKnee', 'lAnkle', 'rAnkle', 'lToe', 'rToe']) p[k] = q[k]; p.crouch = Math.max(q.crouch, .1); return p; }
  if (FMOVES[st]) return p; // strikes belong to tenderFight
  if (st === 'lamp' || st === 'lampshot') { const F = s.mv && s.mv.feet, w = F && F.on ? tmS(0, 1, LH.walk) : 0; if (w > .01) { const q = JSON.parse(JSON.stringify(p)); q.crouch = Math.min(q.crouch, .17) + .02 * F.give; q.hips[1] = p.hips[1] * .8; tmStepLegs(q, s, s.mv); p.spine[1] += (p.hips[1] - q.hips[1]) * w; for (let i = 0; i < 3; i++) p.hips[i] = lerp(p.hips[i], q.hips[i], w); tmMixLeg(p, 'l', q, w); tmMixLeg(p, 'r', q, w); p.crouch = lerp(p.crouch, q.crouch, w); } return p; } // walking with the laser up: her feet, under the aim (16j)
  if (st === 'idle') tmLocomote(p, s, s.mv || {});
  else if (st === 'skid') tmSkid(p, s);
  else if (st === 'pant') tmPant(p, s);
  else if (st === 'dodge') tmDodge(p, s, s.mv || {});
  else if (st === 'vault') tmVault(p, s, s.mv || {});
  return p; }

// the guard: footwork below a run, running with her hands up above it, and a short change from one to the other
function tmLocomote(p, s, mv) { if (!s.guard || !mv.feet) return tmGait(p, s, mv); const sh = tmS(0, 1, mv.sh); if (sh <= .001) return tmGait(p, s, mv);
  if (sh >= .999) return tmFootwork(p, s, mv); const q = tmGait(JSON.parse(JSON.stringify(p)), s, mv); tmFootwork(p, s, mv);
  for (const k in p) { if (k === 'crouch') p.crouch = lerp(q.crouch, p.crouch, sh); else for (let i = 0; i < 3; i++) p[k][i] = lerp(q[k][i], p[k][i], sh); } }
function tmFootwork(p, s, mv) { const v = mv.v, k = tmS(.1, 1.6, v), F = mv.feet, SH = TMOVE.shuffle, dx = mv.dx * k, dz = mv.dz * k, fast = tmS(1.2, 3.6, v);
  // hips bladed, opening toward the side she's going to; the shoulders stay on him
  const hy = FSTANCE.hips + .1 * Math.max(0, dz) + .2 * Math.max(0, dx) - .12 * Math.max(0, -dx); p.spine[1] += (p.hips[1] = hy, FSTANCE.hips - hy) * .8; p.head[1] = FSTANCE.head[1] - (hy - FSTANCE.hips) * .2;
  // weight a little into the way she's going, never leaning back away from him; low, with a small give as each foot takes her
  const land = F.give; p.spine[0] += .07 * dz * (dz > 0 ? 1 : -.5) * (.5 + fast) + .05 * fast; p.spine[2] -= .1 * dx * (.5 + .5 * fast); p.head[2] += .06 * dx; p.hips[2] -= .04 * dx;
  p.crouch = lerp(SH.crouch[0], SH.crouch[1], fast) + .022 * land * k + Math.abs(Math.sin((s.t || 0) * 4.6)) * .012 * (1 - k);
  tmStepLegs(p, s, mv); tmFinish(p); }
// the legs that reach from these hips to where the feet are
function tmStepLegs(p, s, mv) { const F = mv.feet, SC = tmScale(), c = Math.cos(F.yaw), sn = Math.sin(F.yaw); let cr = p.crouch;
  for (const [side, sg] of TM_SIDES) { const f = F[side], wx = f.x - F.px, wz = f.z - F.pz; f.lx = (wx * c - wz * sn) / SC; f.lz = (wx * sn + wz * c) / SC;
    const hx = Math.cos(p.hips[1]) * sg * FIG.legX, hz = -Math.sin(p.hips[1]) * sg * FIG.legX, d = Math.hypot(f.lx - hx, f.lz - hz), dm = (FIG.thigh + FIG.shin) * .985, y = tmAnkleY(f.y, f.pitch) - F.vy / SC; // hips low enough for both feet to reach
    cr = Math.max(cr, Math.min(.3, FIG.hip - y - Math.sqrt(Math.max(.05, dm * dm - d * d)))); }
  p.crouch = cr;
  for (const [side, sg] of TM_SIDES) { const f = F[side]; tmPlace(p, side, sg, f.lx, tmAnkleY(f.y, f.pitch) - F.vy / SC, f.lz, angDiff(F.yaw, f.yaw), f.pitch, f.pitch > 0 ? f.pitch : 0); }
  return p; }
const TM_SIDES = [['l', 1], ['r', -1]];
// ankle height for a foot lifted y metres and tipped by pitch (+ heel up, about the ball of the foot; - toe up, about the heel)
const tmAnkleY = (y, pitch) => FIG.hip - FIG.thigh - FIG.shin + y / tmScale() + (pitch > 0 ? .07 * (Math.cos(pitch) - 1) + .1 * Math.sin(pitch) : .04 * Math.sin(-pitch));
// one leg solved in three dimensions, under whatever the hips are doing: the ankle at (X, Y, Z) in her own frame (model units, from the floor under her),
// the foot turned by fy and tipped by pitch, the knee over the toes. So the sole is flat on the floor whichever way the pelvis is turned
const _tq = new THREE.Quaternion(), _tq2 = new THREE.Quaternion(), _tq3 = new THREE.Quaternion(), _te = new THREE.Euler(), _tm = new THREE.Matrix4(), _tm2 = new THREE.Matrix4(), _tv = [0, 1, 2, 3, 4, 5].map(() => new THREE.Vector3());
function tmPlace(p, side, sg, X, Y, Z, fy, pitch, toe) { const T = FIG.thigh, S = FIG.shin, [v, pole, ax, u, w, w0] = _tv;
  _tq.setFromEuler(_te.set(p.hips[0], p.hips[1], p.hips[2])); _tq2.copy(_tq).invert();
  v.set(X, Y - FIG.hip + p.crouch, Z).applyQuaternion(_tq2); v.x -= sg * FIG.legX; pole.set(Math.sin(fy + sg * .12), .15, Math.cos(fy + sg * .12)).applyQuaternion(_tq2);
  const d = clamp(v.length(), .2, (T + S) * .997), kn = Math.PI - Math.acos(clamp((T * T + S * S - d * d) / (2 * T * S), -1, 1));
  u.copy(v).normalize(); ax.crossVectors(pole, u).normalize(); w.crossVectors(ax, u); _tm.makeBasis(ax, u, w); // the hinge across, the way down to the ankle, and what's left
  const ay = -(T + S * Math.cos(kn)), az = -S * Math.sin(kn), l = Math.hypot(ay, az); v.set(1, 0, 0); u.set(0, ay / l, az / l); w0.crossVectors(v, u); _tm2.makeBasis(v, u, w0).transpose(); _tm.multiply(_tm2);
  _te.setFromRotationMatrix(_tm, 'XYZ'); const L = p[side + 'Leg'], K = p[side + 'Knee']; L[0] = _te.x; L[1] = _te.y; L[2] = _te.z; K[0] = kn; K[1] = K[2] = 0;
  _tq.multiply(_tq3.setFromRotationMatrix(_tm)).multiply(_tq3.setFromAxisAngle(v, kn)).invert(); // floor frame seen from the shin
  _tq.multiply(_tq3.setFromEuler(_te.set(0, fy, 0))).multiply(_tq3.setFromAxisAngle(v, pitch)); _te.setFromQuaternion(_tq, 'XYZ'); p[side + 'Ankle'] = [_te.x, _te.y, _te.z]; p[side + 'Toe'] = [toe, 0, 0]; }

// ---- where her feet are, once a frame (world space). A planted foot does not move. A step goes from where the foot was to where it will be needed: under her
// stance as it will be when it lands, half a stride ahead. The foot on the side she's going to steps first and the other closes up to it, never past it.
// Standing still, she only steps when she has turned or drifted off her stance.
const _tRest = []; // where the stance puts each foot, from between her hips (model units)
function tmRest(i) { const F = FSTANCE; return _tRest[i] || (_tRest[i] = i ? legFoot([0, F.hips, 0], -1, F.rLeg, F.rKnee) : legFoot([0, F.hips, 0], 1, F.lLeg, F.lKnee)); }
function tmLift(f, T) { f.u = 0; f.T = T; f.fx = f.x; f.fz = f.z; f.fy = f.yaw; f.fp = f.pitch; f.y0 = f.y; }
function tmStepTick(pl, dt, o) { const mv = pl.mv, S = TMOVE.shuffle, SC = tmScale(), hop = pl.state === 'dodge' && !pl.rolling;
  const F = mv.feet || (mv.feet = { on: false, c: 0, give: 0, l: { x: 0, z: 0, y: 0, yaw: 0, pitch: 0, u: -1, T: .2, st: 0 }, r: { x: 0, z: 0, y: 0, yaw: 0, pitch: 0, u: -1, T: .2, st: 0 } });
  // put somewhere else in one frame (a cut, a door, a reload): her feet come with her, or the legs would reach back to where they were
  const jx = pl.x - (mv.ox ?? pl.x), jz = pl.z - (mv.oz ?? pl.z); if (Math.hypot(jx, jz) > Math.max(1, 20 * dt)) { mv.ox = pl.x; mv.oz = pl.z; mv.vx = mv.vz = 0; pl.root.position.set(pl.x, pl.visY || 0, pl.z); for (const f of [F.l, F.r]) for (const k of ['', 'f', 't']) if (f[k + 'x'] !== undefined) { f[k + 'x'] += jx; f[k + 'z'] += jz; } }
  // how she is really moving: over the floor, not what the stick asked for (a wall stops her feet too)
  const vx = clamp((pl.x - (mv.ox ?? pl.x)) / Math.max(dt, 1e-3), -16, 16), vz = clamp((pl.z - (mv.oz ?? pl.z)) / Math.max(dt, 1e-3), -16, 16); mv.ox = pl.x; mv.oz = pl.z; const a = Math.min(1, dt * 22); mv.vx = (mv.vx || 0) + (vx - (mv.vx || 0)) * a; mv.vz = (mv.vz || 0) + (vz - (mv.vz || 0)) * a;
  const V = Math.hypot(mv.vx, mv.vz), cy = Math.cos(pl.yaw), sy = Math.sin(pl.yaw); let tx = V > .08 ? (mv.vx * cy - mv.vz * sy) / V : 0, tz = V > .08 ? (mv.vx * sy + mv.vz * cy) / V : 1; // which way that is from where she faces
  const e = Math.min(1, dt * 16); if (mv.dx === undefined || mv.still) { mv.dx = tx; mv.dz = tz; } mv.dx += (tx - mv.dx) * e; mv.dz += (tz - mv.dz) * e; mv.still = V <= .08; mv.dir = Math.atan2(mv.dx, mv.dz);
  const run = mv.running = o.inCombat && V > (mv.running ? S.run[1] : S.run[0]) && Math.abs(mv.dir) < S.run[2] * (mv.running ? 1.2 : 1); mv.sh = clamp((mv.sh ?? 1) + (run ? -1 : 1) * dt * 7, 0, 1);
  F.px = pl.x; F.pz = pl.z; F.yaw = pl.yaw; F.vy = pl.visY || 0; F.give = Math.max(0, F.give - dt * 7);
  if (!(((pl.state === 'lamp' || pl.state === 'lampshot') && LH.walk > .02 && !G.zeroG) || (o.inCombat && (pl.state === 'idle' || pl.state === 'run' || pl.state === 'charging') && (mv.sh > .001 || !run) && !G.zeroG && !G.burn) || hop)) { F.on = false; return; }
  if (!F.on) { F.on = true; F.hop = null; F.k = 0; F.c = 0; F.go = false; // take over from wherever the last pose left her feet
    for (const [s] of TM_SIDES) { const f = F[s], q = pl.h.parts[s + 'Ankle']; q.updateWorldMatrix(true, false); _tv[0].setFromMatrixPosition(q.matrixWorld); f.x = _tv[0].x; f.z = _tv[0].z; f.y = Math.max(0, _tv[0].y - (FIG.hip - FIG.thigh - FIG.shin) * SC); f.st = .3;
      _tv[1].set(0, 0, 1).transformDirection(q.matrixWorld); f.yaw = pl.yaw + clamp(angDiff(pl.yaw, Math.atan2(_tv[1].x, _tv[1].z)), -1, .6); f.pitch = 0; f.u = -1; if (f.y > .03) { tmLift(f, .16); f.u = .4; } else f.y = 0; } }
  F.k += dt;
  const slow = 1 - tmS(1.2, 3.6, V), air = lerp(S.air[1], S.air[0], slow), L = S.step[0] + S.step[1] * V, rate = V / L, walk = tmS(.12, .7, V), half = L * (1 - air) / 2 * walk; // half: how far a planted foot travels to either side of its place under her
  // which foot leads: the left going forward or left, the right going back or right
  const lead = Math.tanh((mv.dx + mv.dz) * 2.8), gap = .5 - (.5 - S.gap) * lead, RL = tmRest(0), RR = tmRest(1);
  const nat = ((RL[0] - RR[0]) * mv.dx + (RL[2] - RR[2]) * mv.dz) / 2, need = Math.max(nat * Math.sign(lead), (half + S.near) / SC), along = lerp(nat, Math.sign(lead) * need, Math.abs(lead) * walk);
  const turn = clamp(mv.turn, -6, 6);
  const goal = (f, sg, left, stay) => { const R = sg > 0 ? RL : RR, k = sg * (along - nat); // where this foot belongs, seen from her: her stance, opened out along the way she's going
    const nar = sg * .3 * Math.abs(mv.dx) * walk, lx = R[0] + mv.dx * k + sg * Math.abs(mv.dx) * (1 - lead * lead) * half / SC - nar * ((RL[0] - RR[0]) / 2 - nat * mv.dx), lz = R[2] + mv.dz * k - nar * ((RL[2] - RR[2]) / 2 - nat * mv.dz), yw = pl.yaw + turn * left, c = Math.cos(yw), sn = Math.sin(yw), dv = hop ? (1 - Math.exp(-4 * left)) / 4 : left;
    f.tx = pl.x + mv.vx * dv + (lx * c + lz * sn) * SC + mv.vx * stay; f.tz = pl.z + mv.vz * dv + (lz * c - lx * sn) * SC + mv.vz * stay; f.ty = yw + (sg > 0 ? FSTANCE.hips + .1 : FSTANCE.hips - .12); };
  const l = F.l, r = F.r;
  if (hop) { if (F.hop !== pl.st && !(F.hop < pl.st)) { F.hop = pl.st; F.lift = 0; } F.hop = pl.st; // the leap: the foot on the far side pushes last and lands last
    const [a1, a2] = mv.dx + mv.dz > 0 ? [l, r] : [r, l], D = pl.dur; if (F.lift === 0 && pl.st > .02) { tmLift(a1, D * .62); F.lift = 1; } else if (F.lift === 1 && pl.st > D * .16) { tmLift(a2, D * .62); F.lift = 2; } }
  else if (V > .22) { if (!F.go) { F.go = true; F.c = lead > 0 ? .999 : gap - .001; F.nl = Math.floor(F.c); F.nr = Math.floor(F.c - gap); } // setting off: the lead foot, now
    F.c += dt * rate; const nl = Math.floor(F.c), nr = Math.floor(F.c - gap), T = air / rate;
    if (nl > F.nl) { F.nl = nl; if (l.u < 0) tmLift(l, T); } if (nr > F.nr) { F.nr = nr; if (r.u < 0) tmLift(r, T); } }
  else { F.go = false; if (l.u < 0 && r.u < 0) { let worst = null, wd = 1; for (const [f, sg] of [[l, 1], [r, -1]]) { goal(f, sg, 0, 0); const er = Math.max(Math.hypot(f.tx - f.x, f.tz - f.z) / S.fix, Math.abs(angDiff(f.yaw, f.ty)) / S.turn); if (er > wd && f.st > .05) { wd = er; worst = f; } } if (worst) tmLift(worst, .17); } }
  for (const [side, sg] of TM_SIDES) { const f = F[side];
    if (f.u >= 0) { if (!hop && V > .22) f.T = Math.min(f.T, air / rate * 1.15); f.u = Math.min(1, f.u + dt / f.T); const q = f.u * f.u * (3 - 2 * f.u); goal(f, sg, (1 - f.u) * f.T, hop ? .04 : half / Math.max(V, .2));
      f.x = lerp(f.fx, f.tx, q); f.z = lerp(f.fz, f.tz, q); f.yaw = f.fy + angDiff(f.fy, f.ty) * q; f.y = (hop ? .16 : lerp(S.lift[1], S.lift[0], slow) * (.5 + .5 * walk)) * Math.sin(Math.PI * f.u) + f.y0 * (1 - q);
      const fwd = mv.dz * walk; f.pitch = lerp(f.fp, .1, Math.min(1, f.u * 4)) * (1 - q) + (fwd > 0 ? -.12 * fwd : -.22 * fwd) * tmS(.4, 1, f.u); // going forward she lands heel first, going back on the ball of her foot
      if (f.u >= 1) { f.u = -1; f.st = 0; f.y = 0; F.give = Math.min(1, F.give + .5 + .5 * walk); } }
    else { f.st += dt; const end = V > .22 ? tmS(.55, 1, f.st * rate / (1 - air)) : 0; f.y = Math.max(0, f.y - dt * 1.5); f.pitch += (end * .26 * walk + (side === 'r' ? .1 * (1 - end) : 0) - f.pitch) * Math.min(1, dt * 14); } } } // the heel comes up before the foot does; the back heel is never quite down
// the rig follows most of a pose softly; legs that are standing on a spot have to be exactly there. Called just before the pose is applied (37)
const TM_LOWER = ['hips', 'lLeg', 'rLeg', 'lKnee', 'rKnee', 'lAnkle', 'rAnkle', 'lToe', 'rToe'];
function tenderPlant(pl, tgt, dt) { if (pl.vault) { const k = 1 - Math.exp(-(10 + 400 * Math.min(1, pl.st / .16) ** 2) * dt); blendPose(pl.h.cur, tgt, 1, -Math.log(1 - Math.min(.999, k))); return; } /* the hand and feet are placed against the cover */
  const F = pl.mv && pl.mv.feet; if (!F || !F.on) return; const k = 1 - Math.exp(-(14 + 900 * Math.min(1, F.k / .14) ** 3) * dt), c = pl.h.cur;
  for (const key of TM_LOWER) for (let i = 0; i < 3; i++) c[key][i] = lerp(c[key][i], tgt[key][i], k); c.crouch = lerp(c.crouch, tgt.crouch, k); }

// ---- who she keeps her body toward in a fight: one opponent, held on to. It follows the same choice her next strike makes (strikeTarget), but only once that
// has pointed at someone else for a moment, and never by turning her back on somebody closer or on a blow already coming
const tmSees = e => { const p = player; for (let i = 1; i < 6; i++) { const x = lerp(p.x, e.x, i / 6), z = lerp(p.z, e.z, i / 6); if (!inWalk(x, z, 0) && !blockers.some(b => b.on !== false && b.y1 && b.y1 < 1.4 && x > b.x0 && x < b.x1 && z > b.z0 && z < b.z1)) return false; } return true; };
function tenderFace(p, dt) { const F = TMOVE.face, D = e => Math.hypot(e.x - p.x, e.z - p.z), at = e => Math.atan2(e.x - p.x, e.z - p.z), up = e => e.alive && !e.fled && yGap(e) < 1.7;
  if (G.phase !== 'play' || !G.input || G.cut || G.zeroG || G.burn || ['down', 'ragdoll', 'getup'].includes(p.state)) { p.face = null; return null; }
  let cur = p.face; if (cur && (!up(cur) || D(cur) > F.out)) cur = null;
  p.seeT = (p.seeT || 0) - dt; if (p.seeT <= 0) { p.seeT = .2; if (cur && !tmSees(cur)) { if (p.blind) cur = null; p.blind = true; } else p.blind = false; } // behind a wall for a moment: let him go
  if (ACTIONS[p.state]) { let b = null, bd = .6; for (const e of enemies) if (up(e) && D(e) < 4) { const a = Math.abs(angDiff(p.yaw, at(e))); if (a < bd) { bd = a; b = e; } } if (b) { p.faceT = 0; return p.face = b; } return p.face = cur; } // whoever she has just gone for
  let c = strikeTarget(), far = false; if (!c) { let bd = F.in; for (const e of enemies) if (up(e) && D(e) < bd) { bd = D(e); c = e; } far = true; } else if (!up(c)) c = null;
  if (!c || c === cur) { p.faceT = 0; return p.face = cur; }
  if (!cur) { p.faceT = 0; return p.face = tmSees(c) ? c : null; }
  const coming = (cur.state === 'windup' || cur.state === 'strike' || cur.charging) && D(cur) < 3.6, back = Math.abs(angDiff(at(cur), at(c))) > 1.7 && D(c) > D(cur);
  if (coming || back || (far && D(c) > D(cur) - .8)) p.faceT = 0; else if ((p.faceT = (p.faceT || 0) + dt) > F.dwell && tmSees(c)) { p.faceT = 0; cur = c; }
  return p.face = cur; }
// her pace the way she's going: a little less sideways, less again backwards
function tenderFacePace(p, mx, mz) { const e = p.face; if (!e) return 1; const d = Math.hypot(e.x - p.x, e.z - p.z) || 1, c = ((e.x - p.x) * mx + (e.z - p.z) * mz) / d, F = TMOVE.face; return c > 0 ? lerp(F.side, 1, c) : lerp(F.side, F.back, -c); }
// one frame of turning, eased and never faster than a body can: to him while she's squared up, and out of it again for a moment after she lets him go
function tenderTurn(p, to, dt) { const F = TMOVE.face, d = angDiff(p.yaw, to); p.yaw += clamp(d * (1 - Math.exp(-F.turn * dt)), -F.rate * dt, F.rate * dt); }

function tmGait(p, s, mv) { const v = mv.v !== undefined ? mv.v : s.speed || 0, g = s.guard ? 1 : 0, t = s.t || 0;
  const go = g && mv.dir ? clamp(mv.dir, -1.1, 1.1) * tmS(.6, 1.6, v) : 0; // running past him: the hips and legs go where she's going, the shoulders and hands stay on him
  const w = tmS(.04, .6, v), settle = mv.settle || 0;
  if (!g) tmIdle(p, s, 1 - w, settle);
  if (w <= 0) { tmFinish(p); if (!g) tmBreath(p, s, 1); return p; }
  const r = tmS(1.8, 3.4, v), q = clamp(mv.spr || 0, 0, 1) * r, P = a => lerp(lerp(a[0], a[1], r), a[2], q), M = TMOVE;
  const Ls = tenderStep(v), ph = ((s.phase || 0) + (mv.v !== undefined ? Math.atan(tenderStepRate(v) / TMOVE.blend) * TMOVE.lead : 0)) / (Math.PI * 2), D = P(M.duty), air = 1 - D, run = r;
  // the gait: two steps a cycle, the feet half a cycle apart
  const gl = tmFoot(ph, air, 2 * Ls, P(M.lift), run), gr = tmFoot(ph + .5, air, 2 * Ls, P(M.lift), run);
  const feet = [['l', gl], ['r', gr]].map(([side, a]) => ({ side, z: a.z, y: a.y, a }));
  // hips: soft knees, a bob two beats a cycle; at a run the low point is the foot taking her weight
  const mid = air + D / 2, cb = Math.cos(4 * Math.PI * (ph - mid));
  let crouch = P(M.crouch) + P(M.bob) * (run ? (.5 + .5 * cb) * run + (.5 - .5 * cb) * (1 - run) : .5 - .5 * cb) + g * .03;
  for (const f of feet) if (f.y < .03) crouch = Math.max(crouch, tmReach(f.z, f.y + .05 * tmS(.18, .4, Math.abs(f.z)))); // at the ends of a step she's on her heel or the ball of her foot
  // feet: flat on the floor through the stance; the heel peels up before it leaves; pointed as it goes, toe up as it comes through
  const legs = { lLeg: [0, 0, 0], rLeg: [0, 0, 0], lKnee: [0, 0, 0], rKnee: [0, 0, 0] };
  // pelvis turns with the swinging leg (worked out first: the feet are placed in its frame, so it mustn't drag them sideways)
  const sw = Math.cos(2 * Math.PI * (ph - air)), hy = -P(M.twist) * sw, cy = P(M.counter) * sw;
  const hipY = !g ? lerp(p.hips[1], hy, w) : lerp(p.hips[1], p.hips[1] + hy * .5, w);
  const hz = M.sway * Math.cos(2 * Math.PI * (ph - mid)) * (1 - .5 * run); // the pelvis drops on the swinging side
  for (const f of feet) { const A = f.a; let ga, gt; if (A.sw) { ga = .55 * (1 - tmS(0, .35, A.u)) - .18 * tmS(.45, .9, A.u) * (1 - run * .5); gt = .55 * (1 - tmS(0, .3, A.u)); } else { const hr = tmS(.62, 1, A.u); ga = hr * .6 - .18 * (1 - tmS(0, .2, A.u)) * (1 - run); gt = hr * .6; }
    const lift = .07 * (Math.cos(Math.max(0, ga)) - 1) + .1 * Math.sin(Math.max(0, ga)); // a heel up pivots on the ball: the ankle rises by this
    const side = f.side; legs[side + 'Leg'][2] = (side === 'l' ? -.03 - .02 * run : .03 + .02 * run) - hz;
    tmLeg(legs, side, f.z, f.y + lift, crouch, ga, gt, -f.z * Math.sin(hipY)); }
  // when she's barely moving the idle legs (or the fight stance) still own most of it
  tmMixLeg(p, 'l', legs, w); tmMixLeg(p, 'r', legs, w); p.crouch = lerp(p.crouch, crouch, w);
  // shoulders turn against the pelvis; the head stays on the line of travel
  p.hips[1] = hipY + go; if (!g) p.spine[1] = lerp(p.spine[1], cy - hy, w); else p.spine[1] += cy * .35 * w - go * .75;
  p.hips[2] = hz * w; p.spine[2] -= hz * .7 * w;
  // trunk into the run, head level
  const lean = P(M.lean);
  if (!g) p.spine[0] = lerp(p.spine[0], lean, w); else p.spine[0] += .06 * run * w;
  p.head[0] -= (g ? .06 : lean) * .55 * w + (run * (.5 + .5 * cb) * .025); p.head[1] -= (p.hips[1] + p.spine[1]) * .55 * w;
  p.chest = [Math.sin(t * (1.7 + 1.6 * r)) * (.015 + .02 * r) + p.spine[0] * .2, (g ? 0 : cy * .25) * w, 0];
  if (!g) { // arms answer the legs: back as the same-side foot reaches, a touch behind it
    const as = Math.cos(2 * Math.PI * (ph - air - .04)), A = P(M.arm), fo = P(M.fore), off = -.06 * run;
    for (const [side, sg, zz] of [['l', 1, 1], ['r', -1, -1]]) { let x = A * as * sg + off; if (x < 0) x *= 1 + .3 * q;
      const arm = p[side + 'Arm'], fore = p[side + 'Fore']; arm[0] = lerp(arm[0], x, w); arm[1] = lerp(arm[1], -zz * .08 * run, w); arm[2] = lerp(arm[2], zz * (.1 + .05 * run - .02 * q), w);
      fore[0] = lerp(fore[0], fo + .3 * Math.max(0, x) * run - .15 * Math.max(0, -x) * (1 - run), w);
      p[side + 'Wrist'] = [lerp(p[side + 'Wrist'][0], .05, w * run), 0, p[side + 'Wrist'][2] * (1 - run)];
      p[side + 'Grip'] = [lerp(p[side + 'Grip'][0], .78, run * w), p[side + 'Grip'][1], lerp(p[side + 'Grip'][2], .75, run * w)]; } }
  else { const as = Math.cos(2 * Math.PI * (ph - air - .04)) * .1 * run; p.lArm[0] += as * w; p.rArm[0] -= as * w; }
  // a stop: the weight comes forward over the planted feet and the knees take it
  tmFinish(p); if (!g) tmBreath(p, s, 1 - w); return p; }

// standing: the breath lifts her shoulders a little; the weight drifts from one leg to the other and the pelvis follows it
function tmIdle(p, s, amt, settle) { if (amt <= 0) return; const t = s.t || 0, ws = Math.sin((t + (s.phase || 0)) * .33), side = tmS(-.35, .35, Math.sin(t * .19)) * 2 - 1, br = Math.sin(t * 1.7);
  const hz = .03 * ws * amt; p.hips[2] += hz; p.lLeg[2] -= hz; p.rLeg[2] -= hz; p.spine[2] -= hz * .6;
  p.chest[0] += br * .012 * amt;
  p.crouch += .012 * amt; p.spine[0] += .025 * amt; for (const k of ['lKnee', 'rKnee']) p[k][0] += .05 * amt; for (const k of ['lLeg', 'rLeg']) p[k][0] -= .025 * amt; // never locked out: knees soft, a little forward
  if (settle) { p.crouch += .06 * settle * amt; p.spine[0] += .1 * settle * amt; p.head[0] -= .05 * settle * amt; }
  // and she stands on one leg more than the other, changing over now and then: that hip up, the shoulders level over it, the free foot turned out and a little ahead
  p.hips[2] += .05 * side * amt; p.spine[2] -= .07 * side * amt; p.chest[2] += .02 * side * amt; p.hips[1] += .06 * side * amt; p.spine[1] -= .06 * side * amt; p.crouch += .012 * amt;
  const f = Math.max(0, -side), g = Math.max(0, side), q = { hips: p.hips, crouch: p.crouch }; for (const [sd, sg, X, Z, Y] of [['l', 1, .1 + .035 * f, .0 + .075 * f, .14 + .2 * f], ['r', -1, -.1 - .035 * g, -.03 + .1 * g, .18 + .2 * g]]) { for (const k of ['Leg', 'Knee', 'Ankle', 'Toe']) q[sd + k] = p[sd + k].slice(); tmPlace(q, sd, sg, X, tmAnkleY(0, 0), Z, sg * Y, 0, 0); tmMixLeg(p, sd, q, amt); } }

const tmBreath = (p, s, amt) => { const br = Math.max(0, Math.sin((s.t || 0) * 1.7)) * .025 * amt; p.lClav[2] += br; p.rClav[2] -= br; };
// the skid: a hockey stop. Hips turned across the slide, the lead leg braced out ahead with the heel dug in, low,
// trunk back against it, a hand dropped toward the deck behind her
function tmSkid(p, s) { const k = s.k || 0, e = tmS(0, .16, k) * (1 - tmS(.72, 1, k)), cr = .07 + .2 * e;
  p.hips = [0, -.75 * e, 0]; p.spine = [-.22 * e, .5 * e, .08 * e]; p.head = [.12 * e, .3 * e, -.05 * e]; p.crouch = cr;
  const legs = { lLeg: [0, 0, .12 * e], rLeg: [0, 0, -.1 * e], lKnee: [0, 0, 0], rKnee: [0, 0, 0] };
  tmLeg(legs, 'l', .5 * e, 0, cr, -.35 * e, 0); tmLeg(legs, 'r', -.12 * e, 0, cr, .1 * e, .1 * e); tmMixLeg(p, 'l', legs, 1); tmMixLeg(p, 'r', legs, 1);
  p.lArm = [-.95 * e, 0, .55 * e + .1]; p.lFore[0] = -.45; p.rArm = [.35 * e, 0, -.55 * e - .1]; p.rFore[0] = -.2;
  p.lGrip = [.2, .5, .2]; p.rGrip = [.15, .6, .15]; p.chest = [-.05 * e, .1 * e, 0]; tmFinish(p); }

// catching her breath: hands on her thighs, bent over, the breath heaving her shoulders and slowing; up again at the end
function tmPant(p, s) { const k = s.k || 0, t = s.t || 0, e = tmS(0, .12, k) * (1 - tmS(.74, 1, k)), f = lerp(2.1, 1.3, k), b = Math.sin(t * Math.PI * 2 * f);
  p.hips = [-.12 * e, -.12 * e, 0]; p.crouch = .09 * e + .02; p.spine = [.78 * e + .06 * b * e, .1 * e, 0]; p.head = [-.5 * e - .05 * b * e, -.1 * e, 0];
  const legs = { lLeg: [0, 0, .12], rLeg: [0, 0, -.12], lKnee: [0, 0, 0], rKnee: [0, 0, 0] }, cr = p.crouch;
  tmLeg(legs, 'l', .12 * e, 0, cr, 0, 0); tmLeg(legs, 'r', -.08 * e, 0, cr, 0, 0); tmMixLeg(p, 'l', legs, 1); tmMixLeg(p, 'r', legs, 1);
  p.lArm = [-.42 * e, 0, .2 * e + .06]; p.rArm = [-.42 * e, 0, -.2 * e - .06]; p.lFore[0] = -.12 * e - .2; p.rFore[0] = -.12 * e - .2; // hands on her thighs
  p.lWrist = [.35 * e, 0, .1]; p.rWrist = [.35 * e, 0, -.1]; p.lGrip = [.45, .3, .45]; p.rGrip = [.45, .3, .45];
  p.chest = [.06 * b * e, 0, 0]; tmFinish(p); p.lClav[2] += Math.max(0, b) * .09 * e; p.rClav[2] -= Math.max(0, b) * .09 * e; }

// the dodge. Rolling: a dive with the hands reaching, a tight ball (chin in, knees to chest, arms round the shins) while 37 turns
// her over, and up onto her feet low. Away from the one she's facing, or with no stick: a leap back in her stance, hands up
function tmDodge(p, s, mv) { const k = s.k || 0;
  if (mv.rolling !== false && (mv.rolling || s.rolling)) { const a1 = tmS(.02, .15, k), a2 = tmS(.34, .46, k), up = tmS(.58, .8, k), dive = 1 - a1, over = a1 * (1 - a2), ball = a1 * a2 * (1 - up);
    const mix = (a, o, b, c) => a * dive + o * over + b * ball + c * up, late = tmS(.86, 1, k);
    // in: low, off the back leg, reaching. over: the hands and then the right forearm go down, that arm turned across her like the rim of a wheel, chin on the far
    // collarbone and the trunk rounded, legs still trailing, so it's the back of the shoulder that meets the deck and never her head. Then she tucks and it runs
    // down across her back to the left hip, and up: left foot, right foot, hands home
    p.hips = [0, 0, 0]; p.crouch = mix(.26, .3, .4, .34 - .16 * late); p.spine = [mix(.8, 1.25, 1.25, .5 - .22 * late), mix(.25, .5, .4, .1), mix(-.1, -.4, -.35, 0)]; p.head = [mix(.4, 1.0, 1.05, -.1), mix(.3, .75, .7, .1), mix(-.1, -.65, -.5, 0)];
    p.lLeg = [mix(0, -.75, -2.05, 0), 0, .1 * (over + ball)]; p.rLeg = [mix(0, -.1, -1.7, 0), 0, -.12 * (over + ball)]; p.lKnee[0] = mix(0, .8, 2.3, 0); p.rKnee[0] = mix(0, .35, 1.95, 0);
    p.lAnkle = [mix(0, .3, .5, 0), 0, 0]; p.rAnkle = [mix(0, .7, .5, 0), 0, 0]; p.lToe = [0, 0, 0]; p.rToe = [0, 0, 0];
    for (const [wt, lz, rz, rp] of [[dive, .3, -.34, .55], [up, .18, -.2, .3]]) { if (wt <= 0) continue; // on the deck going in and coming out
      const q = { hips: p.hips, crouch: p.crouch, lLeg: [0, 0, 0], rLeg: [0, 0, 0], lKnee: [0, 0, 0], rKnee: [0, 0, 0] }; tmPlace(q, 'l', 1, .11, tmAnkleY(0, 0), lz, .1, 0, 0); tmPlace(q, 'r', -1, -.11, tmAnkleY(0, rp), rz, -.15, rp, rp);
      for (const side of ['l', 'r']) for (const k of ['Leg', 'Knee', 'Ankle', 'Toe']) for (let n = 0; n < 3; n++) p[side + k][n] += q[side + k][n] * wt; }
    p.lArm = [mix(-1.9, -2.0, -1.1, -.95), 0, mix(.15, .15, .1, .1)]; p.rArm = [mix(-1.7, -2.0, -1.15, -.7), 0, mix(.05, .3, .5, -.12)]; p.lFore[0] = mix(-.35, -.75, -1.6, -1.8); p.rFore[0] = mix(-.6, -.9, -1.35, -2);
    p.lGrip = [mix(.1, .1, .5, .97), .2, mix(.2, .2, .5, .95)]; p.rGrip = [mix(.2, .3, .5, .97), .2, mix(.3, .3, .5, .95)]; p.lWrist = [mix(-.5, -.7, 0, 0), 0, 0]; p.rWrist = [mix(-.2, .3, .3, 0), 0, 0]; p.chest = [mix(.15, .45, .45, .05), .15 * (over + ball), 0]; tmFinish(p); return; }
  // the leap: off the far foot, both feet clear of the floor for a moment, down on the near one and into her knees. Her eyes and her hands stay on him
  const F = FSTANCE, dx = mv.dx || 0, dz = mv.dz === undefined ? -1 : mv.dz, off = tmS(0, .2, k) * (1 - tmS(.45, .7, k)), land = tmS(.5, .75, k) * (1 - tmS(.8, 1, k));
  p.hips = [0, F.hips + .1 * Math.max(0, dx), 0]; p.spine = [F.spine[0] + .14 * off + .1 * land, F.spine[1], -.12 * dx * off]; p.head = [F.head[0] - .08 * off, F.head[1], 0];
  p.lArm = [F.lArm[0] - .12 * off, 0, F.lArm[2]]; p.rArm = F.rArm.slice(); p.lFore[0] = F.lFore + .25 * off; p.rFore[0] = F.rFore; p.lGrip = [.97, .12, .95]; p.rGrip = [.97, .12, .95]; p.lWrist = [-.05, 0, 0]; p.rWrist = [-.05, 0, 0];
  p.crouch = F.crouch + .08 * (1 - tmS(0, .14, k)) + .04 * off + .12 * land; if (mv.feet && mv.feet.on) tmStepLegs(p, s, mv); tmFinish(p); }

// the vault: the left hand goes down on the top just past the near edge and takes her weight, she leans over it, the hips go past beside it and both legs swing
// round on the other side, clear of the top until the far edge is behind them; right foot down first, knees taking it, and on. Everything is placed against the
// cover itself: s is how far along she is (m), s0 and s1 the two edges, D where she lands, all measured from where she left the floor (37)
const tmVaultHips = (V, s) => { const F = TMOVE.vault, up = tmS(.02, V.s0 - .1, s) * (1 - tmS(V.s1 - .02, V.D, s)), st = (FIG.hip - .1) * tmScale(); return lerp(st, Math.max(F.hipMin, V.top + F.hips), up); };
const tenderVaultY = V => tmVaultHips(V, V.s) - (FIG.hip - .1) * tmScale(); // how high 37 carries her
function tmVault(p, s, mv) { const V = mv.va; if (!V) return; const F = TMOVE.vault, SC = tmScale(), u = V.s, rise = tmS(.02, V.s0 - .05, u), over = tmS(.1, V.s0, u) * (1 - tmS(V.s1 - .05, V.D - .12, u)), land = tmS(V.s1, V.D - .05, u), vy = V.y / SC;
  const w = tmS(V.s0 - .5, V.s0 - .16, u) * (1 - tmS(V.s0 + .34, V.s0 + .62, u)) * tmS(.4, .55, V.top); // how much the hand is on it (a low bench she just clears)
  p.crouch = .1 + .1 * Math.sin(Math.PI * land) * .8; p.hips = [.1 * over, -.15 * over, -.5 * over * (.4 + .6 * w)]; p.spine = [.3 * rise * (1 - land) + .2 * land, .1 * over, -.42 * over * w]; p.chest = [.08, .05 * over, -.12 * over * w]; p.head = [-.1 - .1 * over, .05 * over, .5 * over * w];
  p.lArm = [-.75 * rise * (1 - land) - .5 * land, 0, .25]; p.lFore[0] = -.7; p.rArm = [-.35 * rise - .3 * land, 0, -.35 - .65 * over]; p.rFore[0] = -.75; p.lGrip = [lerp(.35, .02, w), .6, lerp(.4, .1, w)]; p.rGrip = [.35, .4, .35]; p.lWrist = [.1, 0, 0]; p.rWrist = [.1, 0, 0]; tmFinish(p);
  // the feet: up off the floor before the near edge, round to her right, over, and down beyond the far one
  const top = Math.max(0, V.top + F.feet);
  for (const [side, sg, a, b, c, d, x, z0, z1, z2] of [['r', -1, 0, V.s0 - .3, V.s1 + .1, V.D - .06, -.78, -.16, .16, .24], ['l', 1, .12, V.s0 - .1, V.s1 + .3, V.D + .16, -.56, -.3, -.12, -.12]]) { const up = tmS(a, b, u) * (1 - tmS(c, d, u)), y = top * up, out = tmS(a + .05, V.s0 + .1, u) * (1 - tmS(V.s1, V.D - .05, u));
    const z = u < V.s1 ? lerp(z0, z1, tmS(a, V.s0 + .1, u)) : lerp(z1, z2, tmS(V.s1, V.D - .1, u)), pt = .3 * up * (1 - out) + .1 * up; tmPlace(p, side, sg, lerp(sg * .1, x, out) / SC, tmAnkleY(y, pt) - vy, z / SC, -.25 * out, pt, 0); }
  if (w > 0) tmHand(p, F.hand[1] / SC, (V.top + .015) / SC - vy, (V.s0 + Math.min(F.hand[0], (V.s1 - V.s0) * .5) - u) / SC, w); }
// the left hand flat on a spot in her own frame, fingers the way she's going: shoulder, elbow (out and back) and wrist solved from wherever the trunk is
const _tHandQ = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 0, -1), new THREE.Vector3(-1, 0, 0))), TM_PALM = .035;
function tmHand(p, X, Y, Z, w) { const [v, pole, ax, u, wv, w0] = _tv, U = FIG.upper, R = FIG.fore, at = _tHandP.set(0, FIG.hip - p.crouch, 0), e = k => _tq3.setFromEuler(_te.set(p[k][0], p[k][1], p[k][2]));
  _tq.identity().multiply(e('hips')).multiply(e('spine')); at.add(v.set(0, FIG.chestY, 0).applyQuaternion(_tq)); _tq.multiply(e('chest')); at.add(v.set(FIG.clavX, FIG.shY, 0).applyQuaternion(_tq)); _tq.multiply(e('lClav')); at.add(v.set(FIG.shX - FIG.clavX, 0, 0).applyQuaternion(_tq));
  _tq2.copy(_tq).invert(); v.set(X, Y + TM_PALM, Z - .05).sub(at).applyQuaternion(_tq2); pole.set(.7, .1, -1).applyQuaternion(_tq2);
  const d = clamp(v.length(), .12, (U + R) * .995), el = Math.PI - Math.acos(clamp((U * U + R * R - d * d) / (2 * U * R), -1, 1)); p.handGap = Math.max(0, v.length() - d);
  u.copy(v).normalize(); ax.crossVectors(u, pole).normalize(); wv.crossVectors(ax, u); _tm.makeBasis(ax, u, wv); const ay = -(U + R * Math.cos(el)), az = R * Math.sin(el), l = Math.hypot(ay, az); v.set(1, 0, 0); u.set(0, ay / l, az / l); w0.crossVectors(v, u); _tm2.makeBasis(v, u, w0).transpose(); _tm.multiply(_tm2);
  _te.setFromRotationMatrix(_tm, 'XYZ'); const A = [_te.x, _te.y, _te.z]; _tq.multiply(_tq3.setFromRotationMatrix(_tm)).multiply(_tq3.setFromAxisAngle(v, -el)).invert().multiply(_tHandQ); _te.setFromQuaternion(_tq, 'XYZ'); const W = [_te.x, _te.y, _te.z];
  delete p.handGap; for (let i = 0; i < 3; i++) { p.lArm[i] = lerp(p.lArm[i], A[i], w); p.lWrist[i] = lerp(p.lWrist[i], W[i], w); } p.lFore[0] = lerp(p.lFore[0], -el, w); }
const _tHandP = new THREE.Vector3();

// once a frame from updatePlayer: what the pose needs to know about how she's moving
function tenderMoveTick(pl, dt, o) { const mv = pl.mv || (pl.mv = { v: 0, spr: 0, settle: 0, top: 0, stopT: 9, turn: 0 });
  const v = pl.speed || 0; mv.spr = pl.sprinting ? clamp((pl.sprintT || 0) / 1.6, 0, 1) : Math.max(0, mv.spr - dt * 4);
  // a stop from a run: remember how fast she was going and let the knees take it
  if (v > mv.top) mv.top = v; else mv.top = Math.max(v, mv.top - dt * 2.5);
  if (o.free && v < .6 && mv.v >= .6 && mv.top > 2.2) { mv.stopT = 0; mv.stopA = clamp(mv.top / 5.5, .35, 1); }
  mv.stopT += dt; mv.settle = mv.stopT < .5 && v < 1 ? mv.stopA * Math.sin(Math.PI * mv.stopT / .5) : 0;
  mv.v = v; mv.rolling = !!pl.rolling; mv.va = pl.vault;
  const tr = angDiff(pl.lastYaw === undefined ? pl.yaw : pl.lastYaw, pl.yaw) / Math.max(dt, 1e-3); // read before 37 updates lastYaw
  mv.turn += (clamp(tr, -9, 9) - mv.turn) * Math.min(1, dt * 10);
  tmStepTick(pl, dt, o); return mv; }
// the roll: 37 turns her over about her hips; this turns the leading shoulder into it, and lifts or drops her so that whatever she's rolling over (hands,
// forearm, shoulder, back, hip, feet) is on the deck and nothing goes through it. Measured on the suit she's wearing: each part's outermost points, found once
const TM_HULLP = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17].map(i => { const y = 1 - (i + .5) / 9, r = Math.sqrt(1 - y * y), a = i * 2.4; return [r * Math.cos(a), y, r * Math.sin(a)]; });
function tmHull(H) { const key = H.helmet ? 'helm' : 'bare'; H.hull = H.hull || {}; if (H.hull[key]) return H.hull[key]; const out = []; H.root.updateMatrixWorld(true);
  for (const k of ['chest', 'spine', 'head', ...['l', 'r'].flatMap(s => ['Arm', 'Fore', 'Wrist', 'Leg', 'Knee', 'Ankle', 'Toe'].map(q => s + q))]) { const o = H.parts[k]; if (!o) continue; const inv = _tm.copy(o.matrixWorld).invert(), pts = [], own = new Set(Object.values(H.parts)); own.delete(o);
    if (k === 'head' && !H.helmet) pts.push(...TM_HULLP.map(d => new THREE.Vector3(d[0] * .1, .12 + d[1] * .115, d[2] * .11))); /* her skull; the hair gives */
    else (function walk(n) { if (n !== o && own.has(n)) return; if (n.isMesh && n.visible && n.geometry && n.geometry.attributes.position) { n.updateWorldMatrix(false, false); /* merged for drawing on a phone (draw-batch), a part no longer keeps this up to date itself */ const q = n.geometry.attributes.position, m = _tm2.multiplyMatrices(inv, n.matrixWorld).clone(), all = []; for (let i = 0; i < q.count; i += 2) all.push(new THREE.Vector3().fromBufferAttribute(q, i).applyMatrix4(m)); for (const d of TM_HULLP) { let b = null, bd = -9; for (const v of all) { const e = v.x * d[0] + v.y * d[1] + v.z * d[2]; if (e > bd) { bd = e; b = v; } } if (b) pts.push(b); } }
      for (const c of n.children) walk(c); })(o);
    out.push([k, o, pts]); }
  return H.hull[key] = out; }
function tenderRollFloor(pl, th, k) { const H = pl.h, R = TMOVE.roll, w = tmS(.02, .24, k) * (1 - tmS(R.to - .22, R.to, k)), hull = tmHull(H);
  H.tilt.rotation.set(th, R.turn * w, -R.tip * w); _tv[0].set(0, FIG.hip - H.cur.crouch, 0).applyEuler(H.tilt.rotation); H.tilt.position.set(-_tv[0].x, 0, -_tv[0].z); H.root.updateMatrixWorld(true);
  let lo = 9; for (const [k, o, pts] of hull) { const e = o.matrixWorld.elements; for (const v of pts) { const y = e[1] * v.x + e[5] * v.y + e[9] * v.z + e[13]; if (y < lo) { lo = y; H.rollLow = k; } } }
  H.tilt.position.y = -(lo - (pl.visY || 0)) / H.scale * tmS(0, .1, k) * (1 - tmS(.92, 1, k)); }
// out of a vault, as she goes back into her stride: how far to lift her so neither boot is through the deck (m)
function tenderLandLift(pl) { const H = pl.h; H.root.updateMatrixWorld(true); let lo = 0; for (const [k, o, pts] of tmHull(H)) if (/Toe|Ankle/.test(k)) { const e = o.matrixWorld.elements; for (const v of pts) lo = Math.min(lo, e[1] * v.x + e[5] * v.y + e[9] * v.z + e[13]); } return -lo; }
// whole-body lean into a turn (on the figure's tilt group, so the feet stay under her): rad
function tenderBank(pl) { const mv = pl.mv; if (!mv || pl.state !== 'idle' && pl.state !== 'run') return 0;
  return clamp(-mv.turn * (pl.speed || 0) * TMOVE.bank * tmS(1.5, 4, pl.speed || 0), -TMOVE.bankMax, TMOVE.bankMax); }

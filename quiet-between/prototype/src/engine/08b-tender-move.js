// ---------------------------------------------------------------- Tender's movement layer
// Runs after tenderFight, for Tender only (other figures keep the shared poseBase locomotion). Takes the pose and the
// pose state (s: state, speed, phase, t, k, guard, mv, ...) and returns the pose.
// She moves like someone trained, in a heavy suit: short quick steps, knees soft, feet that stay where she puts them.
// The legs are placed, not swung: each foot follows a path over the floor (planted and sweeping back at her speed while
// it carries her, lifted and brought through while it doesn't) and a two-bone solve turns that into hip, knee and ankle.
// The pelvis turns with the swinging leg and drops on that side; the shoulders turn against it; the arms answer the legs;
// the head stays level and looks where she's going. In a fight she doesn't jog with her hands up: below a run she steps
// and drags in her stance, lead foot first. The skid, the stop, catching her breath, the roll and the vault live here too.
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
  shuffle: { base: .17, lift: .045, air: [.36, .34], gap: .44, per: 3, upTo: [1.8, 3.1], crouch: .085 }, // guard footwork: step and drag, `per` shuffles a stride cycle
  guardPace: .8,             // top speed in a fight when not sprinting, as a share of her running speed (37)
  blend: 36,                 // how fast the rig follows the pose while she moves (37); high keeps the feet planted
  lead: 1,                   // the gait runs this share of the rig's lag ahead, so what lands on the rig is on time
  bank: .03, bankMax: .13,   // whole-body lean into turns (37): per (rad/s x m/s), capped
  roll: { from: .08, to: .78 }, // dodge roll: the share of the dodge spent turning over (37)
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
  if (st === 'charging' && ((s.mv || {}).v || 0) > .04) { const q = JSON.parse(JSON.stringify(p)); tmLocomote(q, { ...s, guard: true }, s.mv); // held back on the move: the fight's footwork under the cocked shoulder
    p.spine[1] += p.hips[1] - q.hips[1]; for (const k of ['hips', 'lLeg', 'rLeg', 'lKnee', 'rKnee', 'lAnkle', 'rAnkle', 'lToe', 'rToe']) p[k] = q[k]; p.crouch = Math.max(q.crouch, .1); return p; }
  if (FMOVES[st]) return p; // strikes belong to tenderFight
  if (st === 'idle') tmLocomote(p, s, s.mv || {});
  else if (st === 'skid') tmSkid(p, s);
  else if (st === 'pant') tmPant(p, s);
  else if (st === 'dodge') tmDodge(p, s, s.mv || {});
  else if (st === 'vault') tmVault(p, s, s.mv || {});
  return p; }

function tmLocomote(p, s, mv) { const v = mv.v !== undefined ? mv.v : s.speed || 0, g = s.guard ? 1 : 0, t = s.t || 0;
  const w = tmS(.04, .6, v), settle = mv.settle || 0;
  if (!g) tmIdle(p, s, 1 - w, settle);
  if (w <= 0) { tmFinish(p); if (!g) tmBreath(p, s, 1); return; }
  const r = tmS(1.8, 3.4, v), q = clamp(mv.spr || 0, 0, 1) * r, P = a => lerp(lerp(a[0], a[1], r), a[2], q), M = TMOVE;
  const Ls = tenderStep(v), ph = ((s.phase || 0) + (mv.v !== undefined ? Math.atan(tenderStepRate(v) / TMOVE.blend) * TMOVE.lead : 0)) / (Math.PI * 2), D = P(M.duty), air = 1 - D, run = r;
  // the gait: two steps a cycle, the feet half a cycle apart
  const gl = tmFoot(ph, air, 2 * Ls, P(M.lift), run), gr = tmFoot(ph + .5, air, 2 * Ls, P(M.lift), run);
  // the guard: step and drag. Lead (left) foot goes first, the rear follows; one shuffle a step, feet never cross
  const SH = M.shuffle, sh = g * (1 - tmS(SH.upTo[0], SH.upTo[1], v)), c2 = ph * SH.per, Lsh = 2 * Ls / SH.per;
  const sl = tmFoot(c2, SH.air[0], Lsh, SH.lift, 0), sr = tmFoot(c2 - SH.gap, SH.air[1], Lsh, SH.lift, 0);
  const feet = [['l', gl, sl, SH.base], ['r', gr, sr, -SH.base]].map(([side, a, b, base]) => ({ side, z: lerp(a.z, b.z + base, sh), y: lerp(a.y, b.y, sh), a, b }));
  // hips: soft knees, a bob two beats a cycle; at a run the low point is the foot taking her weight
  const mid = air + D / 2, cb = Math.cos(4 * Math.PI * (ph - mid)), sb = Math.cos(2 * Math.PI * (c2 - SH.air[0] / 2));
  let crouch = lerp(P(M.crouch) + P(M.bob) * (run ? (.5 + .5 * cb) * run + (.5 - .5 * cb) * (1 - run) : .5 - .5 * cb), .012 * (.5 + .5 * sb) + SH.crouch, sh) + g * (1 - sh) * .03;
  for (const f of feet) if (f.y < .03) crouch = Math.max(crouch, tmReach(f.z, f.y + .05 * tmS(.18, .4, Math.abs(f.z)))); // at the ends of a step she's on her heel or the ball of her foot
  // feet: flat on the floor through the stance; the heel peels up before it leaves; pointed as it goes, toe up as it comes through
  const legs = { lLeg: [0, 0, 0], rLeg: [0, 0, 0], lKnee: [0, 0, 0], rKnee: [0, 0, 0] };
  // pelvis turns with the swinging leg (worked out first: the feet are placed in its frame, so it mustn't drag them sideways)
  const sw = Math.cos(2 * Math.PI * (ph - air)), hy = -P(M.twist) * sw, cy = P(M.counter) * sw;
  const hipY = !g ? lerp(p.hips[1], hy, w) : lerp(p.hips[1], lerp(p.hips[1] + hy * .5, -.32, sh), w);
  const hz = M.sway * Math.cos(2 * Math.PI * (ph - mid)) * (1 - .5 * run) * (1 - sh); // the pelvis drops on the swinging side
  for (const f of feet) { const A = f.a, B = f.b; let pitch, toe = 0, lift = 0;
    let ga, gt; if (A.sw) { ga = .55 * (1 - tmS(0, .35, A.u)) - .18 * tmS(.45, .9, A.u) * (1 - run * .5); gt = .55 * (1 - tmS(0, .3, A.u)); } else { const hr = tmS(.62, 1, A.u); ga = hr * .6 - .18 * (1 - tmS(0, .2, A.u)) * (1 - run); gt = hr * .6; }
    let sa, stt; if (B.sw) { sa = .25 * (1 - tmS(0, .5, B.u)); stt = sa; } else { sa = tmS(.62, 1, B.u) * .25; stt = sa; }
    pitch = lerp(ga, sa, sh); toe = lerp(gt, stt, sh);
    lift = .07 * (Math.cos(Math.max(0, pitch)) - 1) + .1 * Math.sin(Math.max(0, pitch)); // a heel up pivots on the ball: the ankle rises by this
    const side = f.side; legs[side + 'Leg'][2] = lerp(side === 'l' ? -.03 - .02 * run : .03 + .02 * run, side === 'l' ? .1 : -.12, sh) - hz;
    tmLeg(legs, side, f.z, f.y + lift, crouch, pitch, toe, -f.z * Math.sin(hipY)); }
  // when she's barely moving the idle legs (or the fight stance) still own most of it
  tmMixLeg(p, 'l', legs, w); tmMixLeg(p, 'r', legs, w); p.crouch = lerp(p.crouch, crouch, w);
  // shoulders turn against the pelvis; the head stays on the line of travel
  p.hips[1] = hipY; if (!g) p.spine[1] = lerp(p.spine[1], cy - hy, w); else p.spine[1] += cy * .35 * w * (1 - sh);
  p.hips[2] = hz * w; p.spine[2] -= hz * .7 * w;
  // trunk into the run, head level
  const lean = P(M.lean);
  if (!g) p.spine[0] = lerp(p.spine[0], lean, w); else p.spine[0] += (.06 * run + .04 * sh) * w;
  p.head[0] -= (g ? .06 : lean) * .55 * w + (run * (.5 + .5 * cb) * .025); p.head[1] -= (p.hips[1] + p.spine[1]) * .55 * w;
  p.chest = [Math.sin(t * (1.7 + 1.6 * r)) * (.015 + .02 * r) + p.spine[0] * .2, (g ? 0 : cy * .25) * w, 0];
  if (!g) { // arms answer the legs: back as the same-side foot reaches, a touch behind it
    const as = Math.cos(2 * Math.PI * (ph - air - .04)), A = P(M.arm), fo = P(M.fore), off = -.06 * run;
    for (const [side, sg, zz] of [['l', 1, 1], ['r', -1, -1]]) { let x = A * as * sg + off; if (x < 0) x *= 1 + .3 * q;
      const arm = p[side + 'Arm'], fore = p[side + 'Fore']; arm[0] = lerp(arm[0], x, w); arm[1] = lerp(arm[1], -zz * .08 * run, w); arm[2] = lerp(arm[2], zz * (.1 + .05 * run - .02 * q), w);
      fore[0] = lerp(fore[0], fo + .3 * Math.max(0, x) * run - .15 * Math.max(0, -x) * (1 - run), w);
      p[side + 'Wrist'] = [lerp(p[side + 'Wrist'][0], .05, w * run), 0, p[side + 'Wrist'][2] * (1 - run)];
      p[side + 'Grip'] = [lerp(p[side + 'Grip'][0], .78, run * w), p[side + 'Grip'][1], lerp(p[side + 'Grip'][2], .75, run * w)]; } }
  else if (sh < 1) { const as = Math.cos(2 * Math.PI * (ph - air - .04)) * .1 * run * (1 - sh); p.lArm[0] += as * w; p.rArm[0] -= as * w; }
  // a stop: the weight comes forward over the planted feet and the knees take it
  tmFinish(p); if (!g) tmBreath(p, s, 1 - w); }

// standing: the breath lifts her shoulders a little; the weight drifts from one leg to the other and the pelvis follows it
function tmIdle(p, s, amt, settle) { if (amt <= 0) return; const t = s.t || 0, ws = Math.sin((t + (s.phase || 0)) * .33), br = Math.sin(t * 1.7);
  const hz = .03 * ws * amt; p.hips[2] += hz; p.lLeg[2] -= hz; p.rLeg[2] -= hz; p.spine[2] -= hz * .6;
  p.chest[0] += br * .012 * amt;
  p.crouch += .012 * amt; p.spine[0] += .025 * amt; for (const k of ['lKnee', 'rKnee']) p[k][0] += .05 * amt; for (const k of ['lLeg', 'rLeg']) p[k][0] -= .025 * amt; // never locked out: knees soft, a little forward
  if (settle) { p.crouch += .06 * settle * amt; p.spine[0] += .1 * settle * amt; p.head[0] -= .05 * settle * amt; for (const k of ['lKnee', 'rKnee']) p[k][0] += .18 * settle * amt;
    for (const k of ['lLeg', 'rLeg']) p[k][0] -= .09 * settle * amt; } }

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
// her over, and up onto her feet low. Standing still: a short hop back in her stance, hands up
function tmDodge(p, s, mv) { const k = s.k || 0;
  if (mv.rolling !== false && (mv.rolling || s.rolling)) { const dive = 1 - tmS(.02, .14, k), up = tmS(.64, .9, k), ball = (1 - dive) * (1 - up);
    const mix = (a, b, c) => a * dive + b * ball + c * up;
    p.hips = [0, 0, 0]; p.crouch = mix(.28, .42, .36 - .14 * tmS(.9, 1, k)); p.spine = [mix(.85, 1.4, .5 - .2 * tmS(.9, 1, k)), .3 * ball, .12 * ball]; p.head = [mix(.35, .95, -.1), .45 * ball, .3 * ball]; // head tucked to the side: she goes over a shoulder, not her head
    // legs: placed on the deck going in and coming out, folded to her chest in between
    p.lLeg = [-2.05 * ball, 0, .08 * ball]; p.rLeg = [-1.9 * ball, 0, -.08 * ball]; p.lKnee[0] = 2.35 * ball; p.rKnee[0] = 2.3 * ball;
    p.lAnkle = [.6 * ball, 0, 0]; p.rAnkle = [.6 * ball, 0, 0]; p.lToe = [0, 0, 0]; p.rToe = [0, 0, 0];
    for (const [wt, cr, lz, rz, rp] of [[dive, .28, .3, -.32, .7], [up, p.crouch, .16, -.14, .15]]) { if (wt <= 0) continue;
      const legs = { lLeg: [0, 0, .1], rLeg: [0, 0, -.1], lKnee: [0, 0, 0], rKnee: [0, 0, 0] }; tmLeg(legs, 'l', lz, 0, cr, 0, 0); tmLeg(legs, 'r', rz, .07 * rp, cr, rp, rp);
      for (const side of ['l', 'r']) for (const k of ['Leg', 'Knee', 'Ankle', 'Toe']) for (let n = 0; n < 3; n++) p[side + k][n] += legs[side + k][n] * wt; }
    p.lArm = [mix(-1.5, -1.0, -.75), 0, mix(.2, .35, .3)]; p.rArm = [mix(-1.5, -1.0, -.35), 0, -mix(.2, .35, .3)]; p.lFore[0] = mix(-.3, -1.7, -1.3); p.rFore[0] = mix(-.3, -1.7, -1.1);
    p.lGrip = [.6, .2, .6]; p.rGrip = [.6, .2, .6]; p.chest = [mix(.1, .25, .05), 0, 0]; tmFinish(p); return; }
  const F = FSTANCE, h = Math.sin(Math.PI * k), back = tmS(0, .5, k) * (1 - tmS(.6, 1, k));
  p.hips = [0, F.hips, 0]; p.spine = [F.spine[0] - .1 * back, F.spine[1], 0]; p.head = [F.head[0] + .06, F.head[1], 0];
  p.lArm = F.lArm.slice(); p.rArm = F.rArm.slice(); p.lFore[0] = F.lFore; p.rFore[0] = F.rFore; p.lGrip = [.97, .12, .95]; p.rGrip = [.97, .12, .95]; p.lWrist = [-.05, 0, 0]; p.rWrist = [-.05, 0, 0];
  const cr = F.crouch + .08 * h, legs = { lLeg: [0, 0, F.lLeg[2]], rLeg: [0, 0, F.rLeg[2]], lKnee: [0, 0, 0], rKnee: [0, 0, 0] };
  tmLeg(legs, 'l', .2 - .08 * back, .05 * h, cr, .15 * h, 0); tmLeg(legs, 'r', -.2 - .06 * back, .02 * h, cr, .3 * h, .2 * h);
  tmMixLeg(p, 'l', legs, 1); tmMixLeg(p, 'r', legs, 1); p.crouch = cr; tmFinish(p); }

// the vault: the left hand goes down on the top, the legs swing through together to the left, she lands low and goes on
function tmVault(p, s, mv) { const k = mv.vk !== undefined ? mv.vk : s.k || 0, a = tmS(0, .25, k), sw = tmS(.18, .5, k) * (1 - tmS(.62, .88, k)), land = tmS(.65, .95, k);
  p.hips = [0, .2 * sw, -.45 * sw]; p.crouch = .12 + .08 * land * (1 - tmS(.95, 1, k)) + .05 * a * (1 - sw);
  p.spine = [.35 * a * (1 - land) + .18 * land, -.1 * sw, .42 * sw]; p.head = [.25 * a * (1 - land), .1 * sw, -.3 * sw]; // eyes on the top, then on the landing
  p.lArm = [-.55 * a * (1 - land) - .3 * land, 0, .28 + .12 * sw]; p.lFore[0] = -.08 - .4 * land; // the left hand goes down flat on the top and takes her weight
  p.rArm = [-.45 * a - .2 * land, 0, -.4 - .8 * sw]; p.rFore[0] = -.45; // the right arm out for balance
  p.lLeg = [-.4 * a - .6 * sw + .3 * land * (1 - sw), 0, 1.0 * sw]; p.rLeg = [-.2 * a - .65 * sw + .1 * land, 0, 1.15 * sw]; // both legs swung through together, out to her left
  p.lKnee[0] = .55 * a * (1 - sw) + .35 * sw + .45 * land; p.rKnee[0] = .9 * a * (1 - sw) + .3 * sw + .6 * land;
  for (const side of ['l', 'r']) { const L = p[side + 'Leg'], K = p[side + 'Knee']; p[side + 'Ankle'] = [-(L[0] + K[0]) * .7 + .3 * sw, 0, -L[2] * .5]; p[side + 'Toe'] = [0, 0, 0]; }
  p.lGrip = [.1, .6, .1]; p.rGrip = [.3, .4, .3]; tmFinish(p); }

// once a frame from updatePlayer: what the pose needs to know about how she's moving
function tenderMoveTick(pl, dt, o) { const mv = pl.mv || (pl.mv = { v: 0, spr: 0, settle: 0, top: 0, stopT: 9, turn: 0 });
  const v = pl.speed || 0; mv.spr = pl.sprinting ? clamp((pl.sprintT || 0) / 1.6, 0, 1) : Math.max(0, mv.spr - dt * 4);
  // a stop from a run: remember how fast she was going and let the knees take it
  if (v > mv.top) mv.top = v; else mv.top = Math.max(v, mv.top - dt * 2.5);
  if (o.free && v < .6 && mv.v >= .6 && mv.top > 2.2) { mv.stopT = 0; mv.stopA = clamp(mv.top / 5.5, .35, 1); }
  mv.stopT += dt; mv.settle = mv.stopT < .5 && v < 1 ? mv.stopA * Math.sin(Math.PI * mv.stopT / .5) : 0;
  mv.v = v; mv.rolling = !!pl.rolling; mv.vk = pl.vault ? clamp(pl.vault.t / pl.vault.dur, 0, 1) : undefined;
  const tr = angDiff(pl.lastYaw === undefined ? pl.yaw : pl.lastYaw, pl.yaw) / Math.max(dt, 1e-3); // read before 37 updates lastYaw
  mv.turn += (clamp(tr, -9, 9) - mv.turn) * Math.min(1, dt * 10);
  return mv; }
// the roll: 37 turns her over about her hips; this lifts or drops her so that whatever she's rolling over (hands, shoulders,
// back, seat, feet) is on the deck and nothing goes through it. Measured on the posed rig, so it fits whatever the pose is
const TM_ROLLPTS = [['head', .13], ['chest', .15], ['spine', .14], ['hips', .13], ['lKnee', .07], ['rKnee', .07], ['lAnkle', .07], ['rAnkle', .07], ['lToe', .04], ['rToe', .04], ['lFore', .06], ['rFore', .06], ['lWrist', .05], ['rWrist', .05]];
let _tmV = null;
function tenderRollFloor(pl, th) { const H = pl.h, P = H.parts, h = FIG.hip - H.cur.crouch; _tmV = _tmV || new THREE.Vector3();
  H.tilt.rotation.x = th; H.tilt.position.set(0, 0, -h * Math.sin(th)); H.root.updateMatrixWorld(true);
  let lo = 9; for (const [k, r] of TM_ROLLPTS) { const o = P[k]; if (!o) continue; o.getWorldPosition(_tmV); const y = _tmV.y - r * H.scale; if (y < lo) { lo = y; H.rollLow = k; } }
  H.tilt.position.y = -(lo - (pl.visY || 0)) / H.scale * tmS(0, .5, th) * (1 - tmS(Math.PI * 2 - .35, Math.PI * 2, th)); } // on her feet at either end, the legs are placed already
// whole-body lean into a turn (on the figure's tilt group, so the feet stay under her): rad
function tenderBank(pl) { const mv = pl.mv; if (!mv || pl.state !== 'idle' && pl.state !== 'run') return 0;
  return clamp(-mv.turn * (pl.speed || 0) * TMOVE.bank * tmS(1.5, 4, pl.speed || 0), -TMOVE.bankMax, TMOVE.bankMax); }

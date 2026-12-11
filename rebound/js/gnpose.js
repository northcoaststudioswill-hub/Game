// GOT NEXT POSES: the street-ball animation library from GOT NEXT (North Coast Studios), brought over so Kip can
// hoop at the park. Unchanged apart from this header and the module wrapper: every pose is joint angles on a
// 13-joint rig (hips, spine, chest, neck; shoulder/elbow/wrist; hip/knee/ankle, R and L), radians, three.js
// XYZ Euler, x < 0 swings a limb forward. js/character.js maps those joints onto Kip's bones (the 'hoop' clip).
// poseOf(anim, t, opts): idle, dribble, run, shoot, fake, floater, layup, hop, dunk, jump, move, celeb, ...
import * as THREE from 'three';
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t;
// ---- poses. Angles in radians; x<0 swings a limb forward. Unlisted joints relax to zero. ----
const POSE = { zero: [0, 0, 0] };
function setP(p, k, x, y, z) { p[k] = [x || 0, y || 0, z || 0]; }
// ---- a real walk: joint angles through one stride, from normative gait-lab data (sagittal plane, degrees) ----
// 0 = heel strike, 0.6 = toe off (stance 60%, swing 40%). Hip: + flexion (leg in front). Knee: + flexion. Ankle: + dorsiflexion.
const GAIT_HIP = [[0, 30], [0.1, 27], [0.3, 11], [0.5, -9], [0.6, -3], [0.7, 14], [0.85, 32], [1, 30]];
const GAIT_KNEE = [[0, 4], [0.12, 17], [0.3, 8], [0.42, 5], [0.55, 22], [0.62, 40], [0.72, 60], [0.82, 46], [0.92, 14], [1, 4]];
const GAIT_ANKLE = [[0, 0], [0.08, -6], [0.3, 6], [0.45, 10], [0.55, 0], [0.62, -17], [0.72, -6], [0.85, 2], [1, 0]];
function gcurve(K, u) {           // smooth (Catmull-Rom) through the keyframes, wrapping round the cycle
  u = ((u % 1) + 1) % 1; let i = 0; while (i < K.length - 2 && K[i + 1][0] <= u) i++;
  const a = K[i], b = K[i + 1], p0 = K[i - 1] || [K[K.length - 2][0] - 1, K[K.length - 2][1]], p3 = K[i + 2] || [1 + K[1][0], K[1][1]];
  const t = (u - a[0]) / (b[0] - a[0]), t2 = t * t, t3 = t2 * t, m1 = (b[1] - p0[1]) / (b[0] - p0[0]) * (b[0] - a[0]) * 0.5, m2 = (p3[1] - a[1]) / (p3[0] - a[0]) * (b[0] - a[0]) * 0.5;
  return (2 * t3 - 3 * t2 + 1) * a[1] + (t3 - 2 * t2 + t) * m1 + (-2 * t3 + 3 * t2) * b[1] + (t3 - t2) * m2;
}
const D2R = Math.PI / 180;
function walkPose(p, o) {
  const S_ = (k, x, y, z) => { p[k] = [x || 0, y || 0, z || 0]; };
  const a = o.amp === undefined ? 1 : o.amp, ah = o.hipA === undefined ? a : o.hipA, ps = o.psi || 0, sw = o.swag || 0, th = o.thigh || 0.48, sh = o.shin || 0.48;
  let lowest = 0;
  for (const [side, off] of [['R', 0], ['L', 0.5]]) {
    const u = ps + off, hip = (11 + (gcurve(GAIT_HIP, u) - 11) * ah) * D2R, kn = (4 + (gcurve(GAIT_KNEE, u) - 4) * (0.45 + 0.55 * a)) * D2R, an = gcurve(GAIT_ANKLE, u) * a * D2R;
    S_('hp' + side, -hip, 0, side === 'R' ? -0.03 : 0.03); S_('kn' + side, kn); S_('an' + side, -(-hip + kn) - an);
    lowest = Math.max(lowest, th * Math.cos(hip) + sh * Math.cos(-hip + kn));           // the standing leg reaches the ground
  }
  p.y = (lowest - (th + sh)) * 0.78;                 /* a real walker's knees and ankles smooth the bob a little more */
  // pelvis: turns with the forward leg, the swing side drops a little; trunk counter-turns; head steady
  const c = Math.cos(2 * Math.PI * ps), s2 = Math.sin(4 * Math.PI * ps), pz = -0.04 * Math.sin(2 * Math.PI * ps) * a, py = 0.07 * c * a;
  S_('hips', 0.02, py, pz);
  for (const s of ['R', 'L']) { const h = p['hp' + s]; h[1] -= py; h[2] -= pz; }       /* the hips turn and tilt; the legs (and feet) do not go with them */
  S_('spine', 0.04, -0.03 * c * a, 0.015 * sw);
  S_('chest', 0.01 + 0.01 * s2 * a, -0.06 * c * a - 0.02 * sw, -0.03 * Math.sin(2 * Math.PI * ps) * sw * a);
  S_('neck', -0.05, 0.08 * c * a, 0); S_('head', -0.02 + 0.015 * sw * Math.abs(s2));
  // arms swing opposite the legs: the right arm is furthest forward when the left heel strikes
  for (const [side, off, k] of [['R', 0.5, 1 + 0.12 * sw], ['L', 0, 1 - 0.18 * sw]]) {
    const f = Math.cos(2 * Math.PI * (ps - off)), flex = (6 + 16 * f * k) * a * D2R, lag = Math.cos(2 * Math.PI * (ps - off) - 0.6);
    S_('sh' + side, -flex, 0, side === 'R' ? -0.09 : 0.09); S_('el' + side, -(0.28 + 0.22 * Math.max(0, lag) * a)); S_('wr' + side, -0.12 - 0.05 * sw);
  }
  p.rate = 32;
}
// ---- a real run: joint angles through one running stride (degrees), from running-biomechanics data ----
// 0 = foot strike, toe-off at 0.38 in these reference curves (re-timed below: the faster the run, the shorter the
// stance and the longer the flight). The knee folds to ~95-125 degrees in the swing; the hip drives to ~45-60.
const RUN_HIP = [[0, 28], [0.1, 22], [0.25, 6], [0.38, -12], [0.46, -8], [0.6, 20], [0.75, 44], [0.86, 48], [0.95, 36], [1, 28]];
const RUN_KNEE = [[0, 18], [0.12, 34], [0.2, 36], [0.38, 20], [0.5, 62], [0.62, 96], [0.7, 100], [0.82, 62], [0.93, 24], [1, 18]];
const RUN_ANKLE = [[0, 6], [0.12, 20], [0.2, 22], [0.38, -24], [0.5, -14], [0.7, 0], [1, 6]];
// o.psi stride phase, o.duty stance share of the stride (0.42 jog .. 0.28 sprint), o.k 0 jog .. 1 sprint,
// o.flight seconds in the air between steps, o.hipA stance hip-swing scale
// each run style's swing leg (only the leg in the air, so a planted foot never slides): extra thigh lift, extra knee fold
const RUN_LEGS = { highstep: [0.42, 0.5], bouncy: [0.1, 0.28], glide: [-0.1, -0.32], heavy: [-0.08, -0.24], low: [0.05, 0.26], lean: [0.12, 0.1], pump: [0.16, 0.16], shifty: [0.04, 0.12] };
function runPose(p, o) {
  const S_ = (k, x, y, z) => { p[k] = [x || 0, y || 0, z || 0]; };
  const ps = ((o.psi || 0) % 1 + 1) % 1, d = o.duty || 0.38, k = o.k || 0, ah = o.hipA === undefined ? 1 : o.hipA, th = o.thigh || 0.48, sh = o.shin || 0.48, full = th + sh;
  const warp = u => u < d ? u / d * 0.38 : 0.38 + (u - d) / (1 - d) * 0.62;       // stance and swing re-timed for this speed
  const leg = u => { const w = warp(((u % 1) + 1) % 1), st = w < 0.38; const sw = st ? 0 : (w - 0.38) / 0.62, land = clamp((sw - 0.8) / 0.2, 0, 1), c0 = 3 + 20 * ah;       /* the swing ends where the stance begins: no snap at foot strike */
    const hipS = gcurve(RUN_HIP, w) * (1 + 0.32 * k), hip = (st ? 3 + (gcurve(RUN_HIP, w) - 8) * ah : lerp(hipS, c0, land * land)) * D2R, kn = gcurve(RUN_KNEE, w) * (st ? 1 : 1 + 0.32 * k) * D2R, an = gcurve(RUN_ANKLE, w) * (st && w < 0.1 ? 0.4 : 1) * D2R; const lg = RUN_LEGS[o.rs], hs = !st && lg ? Math.sin(Math.PI * sw) * (0.6 + 0.4 * k) : 0, tb = !st ? Math.sin(Math.PI * sw) * (o.turbo || 0) : 0; return { hip: hip + hs * (lg ? lg[0] : 0) + tb * 0.22, kn: kn + hs * (lg ? lg[1] : 0) + tb * 0.28, an,      /* turbo drives the knee through higher */ reach: th * Math.cos(hip) + sh * Math.cos(-hip + kn) }; };
  let low = 0, stance = false;
  for (const [side, off] of [['R', 0], ['L', 0.5]]) {
    const u = ((ps + off) % 1 + 1) % 1, L = leg(u);
    S_('hp' + side, -L.hip, 0, side === 'R' ? -0.02 : 0.02); S_('kn' + side, L.kn); S_('an' + side, -(-L.hip + L.kn) - L.an);
    if (u < d) { stance = true; low = Math.max(low, L.reach); }
  }
  if (stance) p.y = low - full;
  else {      // both feet off: a short ballistic hop from the toe-off height to the next foot-strike height
    const u = ps < 0.5 ? ps : ps - 0.5, a = clamp((u - d) / (0.5 - d), 0, 1), y0 = leg(d - 0.001).reach, y1 = leg(0).reach, tf = o.flight || 0.1;
    p.y = lerp(y0, y1, a) - full + 4 * (9.8 * tf * tf / 8) * a * (1 - a);
  }
  p.y *= 0.72;          /* a runner's joints soak up some of the rise and fall: a glide, not a pogo */
  // trunk leans into the run; pelvis and shoulders counter-rotate; the head stays level
  const tbo = o.turbo || 0, c = Math.cos(2 * Math.PI * ps), lean = 0.05 + 0.2 * k + 0.12 * tbo, py = (0.06 + 0.04 * k) * c, pz = -0.05 * Math.sin(2 * Math.PI * ps);
  S_('hips', lean * 0.35, py, pz); for (const s of ['R', 'L']) { const h = p['hp' + s]; h[0] += lean * 0.35; h[1] -= py; h[2] -= pz; }
  S_('spine', lean * 0.4, -0.05 * c, 0); S_('chest', lean * 0.25, -0.13 * c, 0); S_('neck', -lean * 0.8, 0.12 * c, 0); S_('head', -0.03);
  // arms: elbows near a right angle, driven from the shoulder, opposite the legs; the hand comes up toward the chin
  for (const [side, off] of [['R', 0.5], ['L', 0]]) {
    // the upper arm swings mostly BEHIND the body (about 40 degrees back, 15-20 forward); the elbow closes as the hand
    // comes up in front and opens as it passes the hip going back
    const f = Math.cos(2 * Math.PI * (ps - off) + 0.5), fl = (-11 + (19 + 34 * k) * f) * D2R * (0.82 + 0.18 * k + 0.4 * tbo);      /* a plain run swings loose; turbo pumps */      /* a jog swings the arms loosely; a sprint pumps them */
    S_('sh' + side, -fl, 0, side === 'R' ? -0.07 : 0.07); S_('el' + side, -(1.3 + (0.25 + 0.3 * k) * Math.max(0, f) - (0.2 + 0.2 * k) * Math.max(0, -f)) * (0.85 + 0.15 * k)); S_('wr' + side, -0.05);
  }
  // run styles (the player's profile): the legs stay the measured stride, the trunk, head and arms carry the character
  const rs = o.rs; if (rs) { const sw = Math.sin(2 * Math.PI * ps), ad = (k2, x, y, z) => { const v = p[k2]; v[0] += x || 0; v[1] += y || 0; v[2] += z || 0; };
    if (rs === 'upright') { ad('spine', -lean * 0.3); ad('chest', -lean * 0.2); ad('neck', lean * 0.5); ad('elR', -0.28); ad('elL', -0.28); }      /* tall, chest up, hands high */
    else if (rs === 'lean') { ad('spine', 0.12); ad('chest', 0.06); ad('neck', -0.14); ad('shR', 0.12); ad('shL', 0.12); }      /* a sprinter's forward lean, arms driving back */
    else if (rs === 'pump') { p.shR[0] *= 1.45; p.shL[0] *= 1.45; p.elR[0] = -1.55; p.elL[0] = -1.55; ad('chest', 0, -0.1 * c, 0); }      /* big arm pump, elbows locked at ninety */
    else if (rs === 'glide') { p.shR[0] *= 0.5; p.shL[0] *= 0.5; p.elR[0] *= 0.62; p.elL[0] *= 0.62; p.chest[1] *= 0.4; p.y *= 0.88; }      /* quiet arms carried low, hardly any bounce */
    else if (rs === 'heavy') { ad('shR', 0, 0, -0.22); ad('shL', 0, 0, 0.22); ad('spine', 0.04, 0, 0.07 * sw); ad('chest', 0, 0, 0.05 * sw); p.y *= 1.1; }      /* arms wide, the trunk rocks side to side */
    else if (rs === 'bouncy') { p.y *= 1.2; ad('neck', 0.05); p.shR[0] *= 1.15; p.shL[0] *= 1.15; ad('wrR', 0.3); ad('wrL', 0.3); }      /* up on the toes, loose wrists */
    else if (rs === 'highstep') { ad('spine', -lean * 0.5); ad('chest', -0.06); ad('neck', 0.06); p.shR[0] = p.shR[0] * 1.2 - 0.25; p.shL[0] = p.shL[0] * 1.2 - 0.25; ad('elR', -0.3); ad('elL', -0.3); p.y = p.y * 1.25 + 0.012; }      /* from ON TWO: tall, chest out, hands up by the chest, prancing */
    else if (rs === 'shifty') { ad('hips', 0, 0.16 * sw, 0.05 * sw); ad('spine', 0.05, -0.1 * sw, 0); ad('chest', 0, -0.22 * sw, 0); ad('neck', 0, 0.2 * sw, 0); p.shR[0] *= 0.85; p.shL[0] *= 0.85; ad('shR', 0, 0, -0.1); ad('shL', 0, 0, 0.1); }      /* from ON TWO: hips and shoulders going, the head stays still */
    else if (rs === 'low') { ad('spine', 0.11); ad('chest', 0.05); ad('neck', -0.12); p.shR[0] *= 0.8; p.shL[0] *= 0.8; ad('elR', -0.2); ad('elL', -0.2); }      /* hunched and tight, eyes up */
  }
  p.rate = 40;
}
export function blendPose(A, B, t) { const o = { y: lerp(A.y || 0, B.y || 0, t), rate: Math.max(A.rate || 16, B.rate || 16) }; const z = POSE.zero; for (const k of new Set([...Object.keys(A), ...Object.keys(B)])) { if (k === 'y' || k === 'rate') continue; const a = A[k] || z, b = B[k] || z; o[k] = [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)]; } return o; }
export function poseOfRaw(anim, t, o) {
  const p = { y: 0, rate: 16 }; o = o || {};
  const S_ = (k, x, y, z) => { p[k] = [x || 0, y || 0, z || 0]; };
  const armsDown = () => { S_('shR', 0.05, 0, -0.1); S_('shL', 0.05, 0, 0.1); S_('elR', -0.25); S_('elL', -0.25); S_('wrR', -0.1); S_('wrL', -0.1); };
  const legs = (hr, kr, hl, kl, spread) => { S_('hpR', hr, 0, -(spread || 0)); S_('knR', kr); S_('hpL', hl, 0, spread || 0); S_('knL', kl); S_('anR', -(hr + kr) * 0.55); S_('anL', -(hl + kl) * 0.55); };
  switch (anim) {
    case 'idle': if (o.prof) { Object.assign(p, idlePose(o.prof, t, o)); break; } { const b = Math.sin(t * 2); armsDown(); p.y = b * 0.006; S_('spine', 0.03); S_('chest', 0.02 + b * 0.02); S_('neck', -0.03); S_('hips', 0, 0, 0.03); S_('hpR', 0, 0, -0.06); S_('hpL', 0, 0, 0.1); break; }
    case 'walk': case 'run': case 'dribble': case 'slide': {
      const a = clamp(o.sp || 0, 0, 1), ph = o.ph || 0, s = Math.sin(ph), c = Math.cos(ph), amp = anim === 'slide' ? 0.35 : 0.25 + a * 0.75;
      // legs: thigh swings, knee folds on the recovery, ankle pushes off behind and dorsiflexes in front
      S_('hpR', -s * amp); S_('hpL', s * amp); S_('knR', 0.15 + amp * 1.25 * Math.max(0, -c)); S_('knL', 0.15 + amp * 1.25 * Math.max(0, c));
      S_('anR', s * amp * 0.55 + 0.1); S_('anL', -s * amp * 0.55 + 0.1);
      // trunk: lean, counter-rotate chest against hips, keep the head level
      S_('hips', 0, -s * 0.1 * amp, 0); S_('spine', 0.05 + a * 0.14); S_('chest', 0.03 + a * 0.08, s * 0.24 * amp, 0); S_('neck', -0.06 - a * 0.14, -s * 0.12 * amp, 0);
      p.y = -0.02 + 0.04 * Math.abs(s) * amp;
      S_('shR', s * amp * 0.85, 0, -0.12); S_('shL', -s * amp * 0.85, 0, 0.12); S_('elR', -0.5 - a * 1.0 - Math.max(0, -s) * 0.3); S_('elL', -0.5 - a * 1.0 - Math.max(0, s) * 0.3); S_('wrR', -0.15); S_('wrL', -0.15);
      if (anim === 'dribble') {
        const d = o.dr || 0, hand = o.hand === 'L' ? 'L' : 'R', sg = hand === 'R' ? -1 : 1, off = hand === 'R' ? 'L' : 'R';
        // a dribbling stance, not a man standing over a ball: standing still the hips sit back and the knees bend (less on the run, where the stride does it)
        const low = 1 - a * 0.6; p.y -= 0.08 + 0.1 * low; S_('spine', 0.2 + a * 0.1 + 0.1 * low); S_('chest', 0.1, s * 0.12 * amp + sg * -0.12, 0); S_('neck', -0.28 - 0.1 * low, 0, 0);
        p.knR[0] += 0.28 + 0.3 * low; p.knL[0] += 0.28 + 0.3 * low; p.hpR[0] -= 0.24 + 0.24 * low; p.hpL[0] -= 0.24 + 0.24 * low; p.hpR[2] -= 0.06 * low; p.hpL[2] += 0.06 * low;
        S_('sh' + hand, -0.5 - d * 0.22, 0, sg * 0.24); S_('el' + hand, -0.55 - d * 0.75); S_('wr' + hand, 0.5 - d * 1.0);     // the wrist snaps the ball down
        S_('sh' + off, -0.8, 0, sg * 0.12); S_('el' + off, -1.4); S_('wr' + off, -0.2); p.rate = 22;                     // off arm bent across in front, shielding the ball
      }
      if (anim === 'slide') { const up = o.up ? 1 : 0; p.y = -0.16; S_('hips', 0.05, 0, 0); legs(-0.6 - s * 0.16, 1.0, -0.6 + s * 0.16, 1.0, 0.36); S_('spine', 0.14); S_('chest', 0.1); S_('neck', -0.22);
        S_('shR', up ? -2.9 : -0.35, 0, up ? -0.15 : -1.05); S_('shL', -0.35, 0, 1.05); S_('elR', up ? -0.2 : -0.45); S_('elL', -0.55); S_('wrR', up ? 0.3 : -0.4); S_('wrL', -0.4);
        // the hands the right stick picked: both high (a wall), one high with the other low for the drive, or both low and digging
        const hs = o.hs, w = Math.sin((o.ph || 0) * 2) * 0.12;      /* the hands stay alive, small stabs with the slide */
        if (hs === 'B') { S_('shR', -2.85, 0, -0.2); S_('shL', -2.85, 0, 0.2); S_('elR', -0.25); S_('elL', -0.25); S_('wrR', 0.3); S_('wrL', 0.3); S_('neck', -0.3); }
        else if (hs === 'R' || hs === 'L') { const h = hs, l = h === 'R' ? 'L' : 'R', sg = h === 'R' ? -1 : 1;
          S_('sh' + h, -2.9 + w * 0.5, 0, sg * 0.3); S_('el' + h, -0.15); S_('wr' + h, 0.35); S_('sh' + l, -0.55 + w, 0, -sg * 0.95); S_('el' + l, -0.4); S_('wr' + l, -0.35); S_('chest', 0.1, -sg * 0.12, 0); }
        else if (hs === 'lowR' || hs === 'lowL') { const h = hs.slice(3), l = h === 'R' ? 'L' : 'R', sg = h === 'R' ? -1 : 1; p.y = -0.2; S_('spine', 0.3); S_('neck', -0.35);
          S_('sh' + h, -1.0 + w * 1.5, 0, sg * 0.25); S_('el' + h, -0.2); S_('wr' + h, -0.5); S_('sh' + l, -0.75 - w, 0, -sg * 0.55); S_('el' + l, -0.35); S_('wr' + l, -0.4); S_('chest', 0.15, -sg * 0.18, 0); } }
      break;
    }
    case 'shoot': case 'fake': {
      const u = clamp(t / (o.rel || 0.6), 0, 1.6), k = o.kick ? 1 : 0, lefty = o.prof && o.prof.hand === 'L';
      Object.assign(p, shotPose(o.prof, u, o.n, true));       /* traditional / high / quick, blended by the player's profile (anim.js) */
      if (k && u >= 0.45) { if (u < 1) { S_('hpL', -0.9, 0, 0.04); S_('knL', 0.62); } else { S_('hpL', -1.1, 0, 0.03); S_('knL', 0.3); } }      /* The Lawsuit: the leg kick */
      if (o.fadeA && u >= 0.45) {        // fadeaway: hips back, shoulders back, the off leg kicks out front for balance
        const a = o.fadeA, fs = o.fadeS || 0; if (fs) { S_('hips', -0.1, 0, fs * 0.2); S_('spine', -0.16, 0, fs * 0.22); S_('chest', -0.14, 0, fs * 0.16); }      /* a drift fade leans to the side it is going */
        if (!fs) S_('hips', -0.14 * a); S_('spine', -0.24 * a); S_('chest', -0.2 * a); S_('neck', 0.16 * a); S_('hpR', 0.12, 0, -0.04); S_('knR', 0.12); S_('hpL', -1.0 * a, 0, 0.08); S_('knL', 0.75 * a); S_('anL', 0.45); S_('anR', 0.85);
      }
      if (o.sideS && u < 0.45) { const d = o.sideS; S_('hips', 0, 0, -d * 0.18); S_('spine', 0.1, 0, d * 0.12); legs(-0.45, 0.8, -0.45, 0.8, 0.26); }   // side-step: wide and low, the body follows the hips
      if (anim === 'shoot' && !o.fadeA && !o.sideS) {      // variant pools: the same jumper does not look identical twice running
        const ad = (k2, x, y, z) => { const v = p[k2] || (p[k2] = [0, 0, 0]); v[0] += x || 0; v[1] += y || 0; v[2] += z || 0; };
        if (u < 0.42) { const g = 1 - u / 0.42;      // the gather: 1 a one-two step in, 2 a hop onto both feet, 3 a turn into it
          if (o.gf === 1) { ad('hpR', -0.35 * g); ad('knR', 0.3 * g); ad('hpL', 0.22 * g); ad('chest', 0, 0.12 * g, 0); }
          else if (o.gf === 2) { ad('knR', 0.25 * g); ad('knL', 0.25 * g); ad('hpR', -0.16 * g); ad('hpL', -0.16 * g); p.y = (p.y || 0) - 0.05 * g; }
          else if (o.gf === 3) { ad('hips', 0, 0.4 * g, 0); ad('chest', 0, 0.25 * g, 0); ad('hpL', 0, 0, 0.1 * g); } }
        if (u > 1.05) { const f = clamp((u - 1.05) / 0.25, 0, 1);      // the follow-through: 1 the arm drops early, 2 held high while the guide hand falls, 3 pointing after it
          if (o.ft === 1) { ad('shR', 1.5 * f); ad('elR', -0.5 * f); ad('wrR', 0.6 * f); }
          else if (o.ft === 2) { ad('wrR', -0.25 * f); ad('neck', -0.12 * f); ad('shL', 1.0 * f); ad('elL', 0.3 * f); }
          else if (o.ft === 3) { ad('shR', 0.35 * f); ad('wrR', 0.9 * f); ad('shL', 1.2 * f); ad('chest', 0, -0.1 * f, 0); } }
        if (u > 1.3) { const l2 = clamp((u - 1.3) / 0.2, 0, 1);      // the landing: 1 one foot and a step, 2 soft and deep
          if (o.ld === 1) { ad('hpR', -0.25 * l2); ad('knR', 0.3 * l2); ad('hpL', 0.15 * l2); }
          else if (o.ld === 2) { ad('knR', 0.3 * l2); ad('knL', 0.3 * l2); ad('hpR', -0.2 * l2); ad('hpL', -0.2 * l2); ad('spine', 0.08 * l2); } }
      }
      p.rate = anim === 'fake' ? 30 : 24; if (lefty) Object.assign(p, mirrorPose(p)); break;
    }
    case 'floater': legs(-1.2, 1.4, 0.25, 0.25); S_('anL', 0.8); S_('spine', 0.05); S_('chest', -0.08); S_('neck', -0.15); S_('shR', -2.7, 0, 0.1); S_('elR', -0.5); S_('wrR', t > 0.2 ? -1.1 : 0.8); S_('shL', -0.5, 0, 0.5); S_('elL', -1.1); p.rate = 22; break;
    case 'layup': {
      const eu = o.euro || 0, u = o.u || 0, k = o.kind || 'lay', rel = u > 0.7;
      legs(0.3, 0.3, -1.3, 1.5); S_('anR', 0.9); S_('hips', 0, 0, -eu * 0.25); S_('spine', 0.08, 0, -eu * 0.15); S_('chest', -0.05, -eu * 0.3, 0); S_('neck', -0.2); S_('shR', -2.95, 0, 0.1 + eu * 0.2); S_('elR', -0.18); S_('wrR', rel ? -0.9 : 0.6); S_('shL', -0.5, 0, 0.45); S_('elL', -1.1); p.rate = 18;
      if (k === 'finger') {          // long reach out in front, the ball rolls off the fingertips, palm up
        legs(0.35, 0.2, -1.45, 1.2); S_('spine', -0.02); S_('chest', -0.1); S_('neck', -0.3); S_('shR', -2.35, 0, 0.05); S_('elR', -0.04); S_('wrR', rel ? 1.1 : 0.2, rel ? 1.2 : 0, 0); S_('shL', -0.3, 0, 0.6); S_('elL', -0.7);
      } else if (k === 'reverse') {  // back to the rim: arch, look up over the shoulder, reach back over the head
        legs(0.2, 0.45, -1.15, 1.45); S_('spine', -0.12); S_('chest', -0.28, 0.25, 0); S_('neck', -0.6, 0.35, 0); S_('shR', -3.45, 0, -0.15); S_('elR', -0.25); S_('wrR', rel ? -1.0 : 0.3); S_('shL', -0.7, 0, 0.7); S_('elL', -0.9);
      } else if (k === 'scoop') {    // underhand from low, under the shot-blocker's arm
        const sw = clamp((u - 0.25) / 0.5, 0, 1); legs(0.3, 0.35, -1.2, 1.55); S_('spine', 0.28); S_('chest', 0.12); S_('neck', -0.35); S_('shR', -0.25 - sw * 1.95, 0, 0.15); S_('elR', -0.12); S_('wrR', 1.25); S_('shL', -0.9, 0, 0.75); S_('elL', -1.35); p.rate = 22;
      } else if (k === 'hang') {     // hang and adjust: up, tuck, pull the ball down while the blocker goes by, then reach and release late
        if (u < 0.28) { legs(0.2, 0.4, -1.2, 1.5); S_('shR', -1.9, 0, 0.15); S_('shL', -1.7, 0, -0.15); S_('elR', -1.0); S_('elL', -1.0); }
        else if (u < 0.68) { legs(-1.3, 1.85, -1.15, 1.75, 0.1); S_('spine', 0.28); S_('chest', 0.12); S_('neck', -0.45); S_('shR', -0.45, 0, 0.2); S_('shL', -0.5, 0, -0.2); S_('elR', -1.6); S_('elL', -1.6); S_('wrR', 0.5); S_('wrL', 0.5); }
        else { legs(-0.2, 0.35, -0.5, 0.6); S_('spine', -0.05); S_('chest', -0.15); S_('neck', -0.35); S_('shR', -2.85, 0, 0.1); S_('elR', -0.12); S_('wrR', u > 0.86 ? -0.9 : 0.5); S_('shL', -1.2, 0, 0.7); S_('elL', -1.5); }
        p.rate = 22;
      } else if (k === 'switch') {   // switch hands in the air: right hand high, both meet in front, the left finishes away from the defender
        legs(0.25, 0.35, -1.25, 1.5);
        if (u < 0.42) { S_('shR', -2.3, 0, -0.35); S_('elR', -0.4); S_('wrR', 0.4); S_('shL', -0.8, 0, 0.5); S_('elL', -1.2); S_('chest', -0.05, 0.25, 0); }
        else if (u < 0.6) { S_('shR', -1.4, 0, 0.2); S_('shL', -1.4, 0, -0.2); S_('elR', -1.3); S_('elL', -1.3); S_('chest', 0, 0, 0); }
        else { S_('shL', -2.95, 0, 0.1); S_('elL', -0.15); S_('wrL', u > 0.8 ? -0.9 : 0.5); S_('shR', -1.35, 0, -0.85); S_('elR', -1.6); S_('chest', -0.08, -0.35, 0); S_('hips', 0, -0.15, 0); }
        S_('neck', -0.3); p.rate = 24;
      } else if (k === 'under') {    // up and under: shown high, pulled down under the blocker's arm, laid in underhand on the far side
        if (u < 0.36) { legs(0.25, 0.35, -1.25, 1.5); S_('shR', -2.7, 0, 0.12); S_('elR', -0.5); S_('wrR', 0.6); S_('shL', -2.2, 0, -0.2); S_('elL', -1.0); S_('chest', -0.1); }
        else if (u < 0.66) { legs(-0.7, 1.4, -0.9, 1.5, 0.08); S_('spine', 0.34, 0.2, 0); S_('chest', 0.16, 0.25, 0); S_('neck', -0.45); S_('shR', -0.5, 0, 0.3); S_('shL', -0.6, 0, -0.3); S_('elR', -1.5); S_('elL', -1.5); S_('wrR', 0.6); S_('wrL', 0.6); }
        else { legs(0.3, 0.3, -0.7, 0.9); S_('spine', 0.1, -0.2, 0); S_('chest', 0, -0.3, 0); S_('neck', -0.4); S_('shR', -2.35, 0, 0.45); S_('elR', -0.1); S_('wrR', 1.25); S_('shL', -0.9, 0, 0.8); S_('elL', -1.3); }
        p.rate = 24;
      } else if (k === 'over') {     // over the top: leaning away, arm all the way up, a high soft one over his hand
        legs(0.15, 0.25, -1.0, 1.3); S_('hips', -0.08); S_('spine', -0.2); S_('chest', -0.22); S_('neck', -0.45); S_('shR', -3.25, 0, 0.08); S_('elR', -0.06); S_('wrR', rel ? -1.3 : 0.9); S_('shL', -1.4, 0, 0.7); S_('elL', -1.6); S_('wrL', 0.2); p.rate = 20;
      } else if (k === 'quick') {    // early, off the wrong foot: short arm, flicked up before the blocker loads
        legs(-1.25, 1.45, 0.3, 0.3); S_('anL', 0.9); S_('spine', 0.12); S_('chest', 0.02); S_('neck', -0.3); S_('shR', -2.3, 0, 0.2); S_('elR', -0.75); S_('wrR', rel ? -1.0 : 0.7); S_('shL', -0.7, 0, 0.5); S_('elL', -1.3); p.rate = 28;
      } else if (k === 'spin') {     // spin in the air: tucked through the turn, then a long reach on the far side
        if (u < 0.6) { legs(-0.9, 1.5, -0.8, 1.4, 0.08); S_('spine', 0.2); S_('chest', 0.1); S_('neck', -0.3); S_('shR', -1.0, 0, 0.25); S_('shL', -1.0, 0, -0.25); S_('elR', -1.6); S_('elL', -1.6); }
        else { legs(0.3, 0.3, -0.9, 1.1); S_('spine', -0.04); S_('chest', -0.14); S_('neck', -0.35); S_('shR', -2.9, 0, 0.12); S_('elR', -0.14); S_('wrR', u > 0.82 ? -0.9 : 0.5); S_('shL', -0.8, 0, 0.7); S_('elL', -1.1); }
        p.rate = 26;
      } else if (k === 'power') {    // two feet, two hands, square to the glass
        legs(-0.35, 0.75, -0.35, 0.75, 0.1); S_('anR', 0.7); S_('anL', 0.7); S_('spine', 0.04); S_('chest', -0.12); S_('neck', -0.3); S_('shR', -2.85, 0, 0.18); S_('shL', -2.85, 0, -0.18); S_('elR', -0.35); S_('elL', -0.35); S_('wrR', rel ? -0.7 : 0.5); S_('wrL', rel ? -0.7 : 0.5); p.rate = 20;
      }
      // contested: the off arm comes up and out to keep the defender off the ball (one-handed finishes only)
      if (o.cont && k !== 'scoop' && k !== 'hang' && k !== 'switch' && u > 0.15) {      // in traffic (the photos at the rim): the off forearm comes up as a shield, the body leans away, the ball goes up on the far side
        const w = clamp((u - 0.15) / 0.15, 0, 1), to = (k2, v3) => { const v = p[k2] || (p[k2] = [0, 0, 0]); for (let i = 0; i < 3; i++) v[i] = lerp(v[i], v3[i], w); };
        to('shL', [-1.35, 0, 0.75]); to('elL', [-1.75, 0, 0]); to('wrL', [0.2, 0, 0]); const sp = p.spine || (p.spine = [0, 0, 0]); sp[2] += 0.1 * w; const ch = p.chest || (p.chest = [0, 0, 0]); ch[1] -= 0.18 * w;
        if (k === 'power' || k === 'over' || k === 'quick' || k === 'under' || k === 'spin') { const r = p.shR || (p.shR = [0, 0, 0]); r[0] = Math.min(r[0], -2.7 * w + r[0] * (1 - w)); r[2] += 0.12 * w; const e = p.elR || (p.elR = [0, 0, 0]); e[0] = lerp(e[0], -0.25, w); } }      /* two hands on the way up, but at the top it is one arm, long, away from him */
      if (o.blocked) { S_('shR', -1.5, 0, -0.55); S_('elR', -0.5); S_('wrR', 0.6); S_('spine', -0.2); S_('chest', -0.25); S_('neck', 0.15); p.rate = 30; }
      break;
    }
    case 'hop': {                    // the hop step: gather to the chest, both feet off, land together low
      const u = clamp(o.u || 0, 0, 1);
      if (u < 0.72) { const e = Math.sin(Math.PI * u / 0.72); legs(-0.5 - e * 0.25, 0.75 + e * 0.35, -0.4 - e * 0.2, 0.7 + e * 0.3, 0.1); S_('anR', 0.6); S_('anL', 0.6); }
      else { p.y = -0.09; legs(-0.62, 1.05, -0.62, 1.05, 0.16); }
      S_('spine', 0.32); S_('chest', 0.14); S_('neck', -0.4); S_('shR', -0.85, 0, 0.25); S_('shL', -0.85, 0, -0.25); S_('elR', -1.65); S_('elL', -1.65); S_('wrR', 0.45); S_('wrL', 0.45); p.rate = 26; break;
    }
    case 'dunk': {
      const u = o.u || 0, st = o.style || 'twohand', slam = u > 0.72, hang = u > 0.8 || !!o.onRim;
      // one-hand dunks leave off one foot: the drive knee comes up, the take-off leg trails straight with the toe pointed.
      // two-hand dunks jump off both, knees tucked. Hanging after the slam, the legs dangle.
      const oneFoot = st !== 'twohand' && st !== 'clutch' && st !== 'reverse' && st !== 'squat' && st !== 'hangtwo';
      if (hang && st === 'squat') legs(-1.45, 1.7, -1.35, 1.65, 0.15);
      else if (hang && st === 'hangtwo') legs(-0.75, 1.15, -0.65, 1.05, 0.1);
      else if (st === 'hammer' && !hang) { legs(0.45, 0.9, 0.3, 0.7, 0.08); S_('anR', 0.6); S_('anL', 0.6); }      /* both feet kicked back, body like a bow */
      else if (hang) legs(-0.3, 0.45, -0.12, 0.3, 0.06);
      else if (st === 'contact') { legs(0.15, 0.35, -1.75, 2.0, 0.06); S_('anR', 0.65); }        // the knee goes up into the defender
      else if (st === 'scratch') { legs(0.35, 1.5, 0.2, 1.35, 0.1); S_('anR', 0.6); S_('anL', 0.6); }   // feet kicked up behind
      else if (oneFoot) { legs(0.18, 0.4, -1.35, 1.75, 0.06); S_('anR', 0.65); }
      else legs(-0.75, 1.1, -0.6, 1.0, 0.12);
      S_('spine', slam ? 0.22 : -0.1); S_('chest', slam ? 0.3 : -0.18); S_('neck', slam ? 0.2 : -0.22);      /* a slight arch on the way up, not a back bend */
      if (st === 'twohand') { const a = slam ? -1.95 : -2.9; S_('shR', a, 0, 0.12); S_('shL', a, 0, -0.12); S_('elR', slam ? -0.2 : -1.2); S_('elL', slam ? -0.2 : -1.2); S_('wrR', slam ? -0.9 : 0.5); S_('wrL', slam ? -0.9 : 0.5); }
      else if (st === 'hammer') {    // basic: arm locked straight overhead, then the whole body snaps down with it
        S_('shR', slam ? -1.75 : -3.3, 0, 0.02); S_('elR', slam ? -0.05 : -0.1); S_('wrR', slam ? -1.1 : 0.3); S_('shL', slam ? -0.2 : -1.1, 0, 0.8); S_('elL', -0.6); S_('spine', slam ? 0.45 : -0.32); S_('chest', slam ? 0.4 : -0.3); S_('neck', slam ? 0.25 : -0.35); p.rate = 30; }
      else if (st === 'lean') {      // basic: coming across the rim, the body laid out sideways, one hand
        S_('hips', 0, 0, slam ? 0.06 : 0.17); S_('spine', slam ? 0.2 : -0.1, 0, slam ? 0.05 : 0.16); S_('chest', slam ? 0.25 : -0.2, 0.2, slam ? 0 : 0.12); S_('shR', slam ? -1.9 : -3.05, 0, -0.25); S_('elR', slam ? -0.15 : -0.4); S_('wrR', slam ? -1.0 : 0.5); S_('shL', 0.2, 0, 0.75); S_('elL', -0.4); }
      else if (st === 'hangtwo') {   // basic: two hands, then pull up and hang a beat
        const a = slam ? (hang ? -2.9 : -2.0) : -3.3; S_('shR', a, 0, 0.14); S_('shL', a, 0, -0.14); S_('elR', slam ? (hang ? -0.9 : -0.25) : -0.95); S_('elL', slam ? (hang ? -0.9 : -0.25) : -0.95); S_('wrR', slam ? -0.6 : 0.5); S_('wrL', slam ? -0.6 : 0.5); if (hang) { S_('spine', 0.1); S_('neck', -0.35); } }
      else if (st === 'tip') {       // basic putback: one long arm, caught at the top and pushed straight back down
        S_('shR', slam ? -2.2 : -3.2, 0, 0.05); S_('elR', slam ? -0.1 : -0.15); S_('wrR', slam ? -1.1 : 0.9); S_('shL', -1.4, 0, 0.6); S_('elL', -0.9); S_('spine', slam ? 0.1 : -0.15); S_('chest', slam ? 0.15 : -0.2); p.rate = 32; }
      else if (st === 'onehand') {   // basic, off the run: one arm straight up, the other out for balance
        S_('shR', slam ? -1.95 : -3.15, 0, 0.05); S_('elR', slam ? -0.15 : -0.3); S_('wrR', slam ? -1.0 : 0.5); S_('shL', -0.55, 0, 0.85); S_('elL', -0.75); S_('chest', slam ? 0.3 : -0.3, slam ? 0 : 0.2, 0); }
      else if (st === 'cock') {      // basic, with lift: ball cocked behind the ear, chest open, then thrown
        S_('shR', slam ? -1.9 : -3.35, 0, -0.3); S_('elR', slam ? -0.12 : -1.5); S_('wrR', slam ? -1.0 : 0.7); S_('shL', -0.9, 0, 0.7); S_('elL', -1.2); if (!slam) { S_('spine', -0.26); S_('chest', -0.38, 0.22, 0); } p.rate = 26; }
      else if (st === 'windmill' || st === 'wind360') { const a = slam ? -1.95 : (0.4 - u / 0.72 * 4.4); S_('shR', a, 0, -0.1); S_('elR', -0.1); S_('wrR', slam ? -0.9 : 0); S_('shL', -0.6, 0, 0.75); S_('elL', -0.8); p.rate = 30; }
      else if (st === 'contact') {   // posterizer: ball cocked way back, forearm into the defender's chest, then through
        S_('shR', slam ? -1.8 : -3.7, 0, -0.08); S_('elR', slam ? -0.1 : -1.45); S_('wrR', slam ? -1.0 : 0.6); S_('shL', -1.35, 0, 0.45); S_('elL', -1.85); S_('wrL', 0.2);
        S_('spine', slam ? 0.38 : 0.1); S_('chest', slam ? 0.4 : 0.08); S_('neck', slam ? 0.1 : -0.45); p.rate = 26;
      }
      else if (st === 'scratch') {   // back scratcher: the ball goes behind the head until it touches the back, body arched
        S_('shR', slam ? -1.95 : -3.95, 0, -0.05); S_('elR', slam ? -0.15 : -2.45); S_('wrR', slam ? -1.0 : 0.9); S_('shL', -0.7, 0, 0.9); S_('elL', -0.8);
        if (!slam) { S_('spine', -0.3); S_('chest', -0.4); S_('neck', -0.25); }
      }
      else if (st === 'gavel') {     // the gavel: arm straight out to the side, swung up and over like a hammer
        const w = clamp(u / 0.72, 0, 1); S_('shR', slam ? -1.95 : lerp(-1.25, -3.35, w), 0, slam ? -0.1 : lerp(-1.35, -0.2, w)); S_('elR', slam ? -0.15 : -0.05); S_('wrR', slam ? -1.0 : 0.2);
        S_('shL', -0.5, 0, 0.9); S_('elL', -0.7); S_('chest', slam ? 0.3 : -0.2, 0, slam ? 0 : 0.18); S_('spine', slam ? 0.22 : -0.15, 0, slam ? 0 : 0.12); p.rate = 24;
      }
      else if (st === 'squat') {     // rim squatter: two hands, then hang on with the knees up
        const a = slam ? (hang ? -2.95 : -2.0) : -3.3; S_('shR', a, 0, 0.14); S_('shL', a, 0, -0.14); S_('elR', slam ? -0.25 : -0.95); S_('elL', slam ? -0.25 : -0.95); S_('wrR', slam ? -0.6 : 0.5); S_('wrL', slam ? -0.6 : 0.5);
        if (hang) { S_('spine', 0.15); S_('chest', 0.1); S_('neck', -0.4); }
      }
      else if (st === 'reverse') {   // back to the rim, both hands go up and back over the head, then down behind
        const a = slam ? -3.75 : -2.9; S_('shR', a, 0, 0.15); S_('shL', a, 0, -0.15); S_('elR', slam ? -0.1 : -0.7); S_('elL', slam ? -0.1 : -0.7); S_('wrR', slam ? -0.8 : 0.4); S_('wrL', slam ? -0.8 : 0.4); S_('spine', slam ? -0.3 : -0.12); S_('chest', slam ? -0.35 : -0.15); S_('neck', -0.55);
      }
      else if (st === 'cradle') {    // ball rocked on the forearm by the hip, swung up behind and over, thrown down
        const w = clamp((u - 0.42) / 0.3, 0, 1), a = slam ? -1.95 : u < 0.42 ? 0.35 : lerp(0.35, -3.7, w);
        S_('shR', a, 0, u < 0.42 ? -0.25 : -0.05); S_('elR', slam ? -0.15 : u < 0.42 ? -1.7 : -0.4); S_('wrR', slam ? -1.0 : 0.6); S_('shL', -0.7, 0, 0.8); S_('elL', -0.8); S_('chest', slam ? 0.3 : -0.25, u < 0.42 ? -0.35 : 0.1, 0); p.rate = 26;
      }
      else if (st === 'clutch') {    // up, down to the waist with the knees tucked, back up, through
        const down = u > 0.3 && u < 0.52, a = slam ? -1.95 : down ? -0.55 : -3.1;
        if (down) legs(-1.35, 1.9, -1.2, 1.8, 0.12);
        S_('shR', a, 0, 0.12); S_('shL', a, 0, -0.12); S_('elR', slam ? -0.2 : down ? -1.5 : -0.6); S_('elL', slam ? -0.2 : down ? -1.5 : -0.6); S_('wrR', slam ? -0.9 : 0.5); S_('wrL', slam ? -0.9 : 0.5); if (down) { S_('spine', 0.25); S_('chest', 0.15); S_('neck', -0.4); } p.rate = 30;
      }
      else if (st === 'legs') {      // between the legs in the air: right hand under the right thigh, left hand takes it and finishes
        const under = u > 0.22 && u < 0.56;
        if (under) { legs(-1.55, 1.25, 0.35, 1.1, 0.18); S_('spine', 0.3); S_('chest', 0.2); S_('neck', -0.35); S_('shR', -0.15, 0, 0.35); S_('elR', -0.35); S_('wrR', 0.4); S_('shL', 0.05, 0, -0.5); S_('elL', -0.3); S_('wrL', 0.5); }
        else if (u <= 0.22) { S_('shR', -1.4, 0, 0.1); S_('shL', -1.4, 0, -0.1); S_('elR', -1.1); S_('elL', -1.1); }
        else { S_('shL', slam ? -1.95 : -3.6, 0, 0.1); S_('elL', slam ? -0.15 : -1.0); S_('wrL', slam ? -1.0 : 0.6); S_('shR', -0.5, 0, -0.85); S_('elR', -0.9); }
        p.rate = 32;
      }
      else { S_('shR', slam ? -1.95 : -3.75, 0, -0.1); S_('elR', slam ? -0.15 : -1.25); S_('wrR', slam ? -1.0 : 0.6); S_('shL', -0.5, 0, 0.85); S_('elL', -0.9); }
      if (o.blocked) { S_('shR', -1.4, 0, -0.6); S_('elR', -0.6); S_('wrR', 0.6); S_('spine', -0.25); S_('chest', -0.3); S_('neck', 0.15); legs(-0.4, 0.7, -0.2, 0.5, 0.1); }   // stuffed
      p.rate = Math.max(p.rate, 22); break;
    }
    case 'jump': legs(0.05, 0.25, 0.02, 0.15, 0.05); S_('anR', 0.8); S_('anL', 0.8); S_('spine', -0.04); S_('chest', -0.1); S_('neck', -0.25); S_('shR', -3.0, 0, 0.12); S_('shL', -2.9, 0, -0.12); S_('elR', -0.1); S_('elL', -0.15); S_('wrR', 0.4); S_('wrL', 0.4); p.rate = 22;
      if (o.v === 1) { S_('shL', -0.9, 0, 0.7); S_('elL', -0.7); S_('chest', -0.1, 0.25, 0); }      /* contest variants: right hand only */
      else if (o.v === 2) { S_('shR', -0.9, 0, -0.7); S_('elR', -0.7); S_('chest', -0.1, -0.25, 0); }      /* left hand only */
      else if (o.v === 3) { S_('spine', 0.14); S_('chest', 0.05); S_('shR', -2.55, 0, 0.1); S_('shL', -2.55, 0, -0.1); legs(0.25, 0.3, 0.2, 0.25, 0.05); }      /* flying at him, both hands out front */
      else if (o.v === 4 || o.v === 5) {      /* closeout: chop steps, one hand stabbing up at the ball, the other out low for balance, body still coming forward */
        const r = o.v === 4 ? 'R' : 'L', l = r === 'R' ? 'L' : 'R', sg = r === 'R' ? 1 : -1; legs(-0.55, 0.85, 0.35, 0.55, 0.12); S_('an' + (r === 'R' ? 'L' : 'R'), 0.5);
        S_('spine', 0.22); S_('chest', 0.1, 0.18 * sg, 0); S_('neck', -0.45); S_('sh' + r, -3.05, 0, sg * 0.05); S_('el' + r, -0.08); S_('wr' + r, 0.5); S_('sh' + l, -0.55, 0, -sg * 0.85); S_('el' + l, -0.55); S_('wr' + l, 0.2); }
      break;
    case 'swat': legs(0.1, 0.3, -0.3, 0.5, 0.08); S_('anR', 0.8); S_('spine', 0.1); S_('chest', 0.15, 0.5, 0); S_('neck', -0.1); S_('shR', -1.7, 0, 0.5); S_('elR', -0.05); S_('wrR', -0.9); S_('shL', -0.4, 0, 0.6); S_('elL', -0.8); p.rate = 34; break;
    case 'steal': { const u = clamp(t / 0.3, 0, 1); p.y = -0.17; legs(-0.95, 1.05, 0.2, 0.5, 0.1); S_('spine', 0.38); S_('chest', 0.18, 0.5 - u * 1.0, 0); S_('neck', -0.4); S_('shR', -1.3, 0, -0.9 + u * 1.6); S_('elR', -0.2); S_('wrR', -0.5); S_('shL', 0.4, 0, 0.5); p.rate = 28;
      if (o.v === 1) { S_('chest', 0.18, -0.5 + u * 1.0, 0); S_('shL', -1.3, 0, 0.9 - u * 1.6); S_('elL', -0.2); S_('wrL', -0.5); S_('shR', 0.4, 0, -0.5); S_('elR', 0); }      /* the other hand */
      else if (o.v === 2) { S_('spine', 0.52); S_('chest', 0.2); S_('shR', -0.9 - u * 0.5, 0, 0.15); S_('shL', -0.9 - u * 0.5, 0, -0.15); S_('elR', -0.4); S_('elL', -0.4); }      /* both hands digging down at it */
      break; }
    case 'punch': { const u = clamp(t / 0.45, 0, 1); p.y = -0.06; legs(-0.5, 0.6, 0.25, 0.25, 0.12); S_('spine', 0.12);      // haymaker: load the right hand back, then throw it through
      if (u < 0.3) { S_('chest', 0, 0.5, 0); S_('shR', 0.55, 0, -0.35); S_('elR', -2.0); S_('shL', -1.0, 0, 0.2); S_('elL', -1.8); }
      else { S_('chest', 0.05, -0.5, 0); S_('neck', 0, 0.3, 0); S_('shR', -1.55, 0, 0.05); S_('elR', -0.08); S_('wrR', 0.1); S_('shL', -0.5, 0, 0.35); S_('elL', -1.9); }
      p.rate = 34; break; }
    case 'clothes': { Object.assign(p, poseOf('run', t, o)); S_('shR', -0.15, 0, -1.5); S_('elR', -0.08); S_('wrR', 0); S_('chest', 0.02, 0.35, 0); p.rate = 30; break; }      /* clothesline: running, the right arm straight out */
    case 'shove': p.y = -0.08; legs(-0.75, 0.75, 0.4, 0.2); S_('spine', 0.3); S_('chest', 0.15); S_('neck', -0.3); S_('shR', -1.5, 0, 0.1); S_('shL', -1.5, 0, -0.1); S_('elR', -0.1); S_('elL', -0.1); S_('wrR', 0.9); S_('wrL', 0.9); p.rate = 30; break;
    case 'pass': { const f = o.flashy; legs(-0.55, 0.55, 0.1, 0.2); S_('spine', 0.14); S_('chest', 0.1, f ? 0.6 : 0, 0); S_('neck', -0.1, f ? -0.7 : 0, 0);
      if (o.nl) { S_('chest', 0.1, -o.nl * 0.55, 0); S_('neck', -0.05, o.nl * 0.75, 0); }      /* no look: the body turned off the target, the eyes further off it */
      const k = o.pk || 'chest', u = clamp(t / 0.2, 0, 1), snap = u < 0.35 ? 0 : 1;     // load, then snap the wrists through
      if (f) { S_('shR', 0.7, 0, -0.3); S_('elR', -1.3); S_('wrR', -0.8); S_('shL', -0.4, 0, 0.5); S_('elL', -0.9); }
      else if (k === 'overhead' || k === 'lob' || k === 'skip' || k === 'entry') { S_('shR', snap ? -2.3 : -2.9, 0, 0.2); S_('shL', snap ? -2.3 : -2.9, 0, -0.2); S_('elR', snap ? -0.2 : -1.3); S_('elL', snap ? -0.2 : -1.3); S_('wrR', snap ? -0.9 : 0.6); S_('wrL', snap ? -0.9 : 0.6); S_('chest', snap ? 0.15 : -0.2); }
      else if (k === 'bounce') { S_('shR', snap ? -0.9 : -0.5, 0, 0.2); S_('shL', snap ? -0.9 : -0.5, 0, -0.2); S_('elR', snap ? -0.1 : -1.4); S_('elL', snap ? -0.1 : -1.4); S_('wrR', snap ? -1.0 : 0.5); S_('wrL', snap ? -1.0 : 0.5); S_('spine', 0.3); }
      else if (k === 'one') { S_('shR', snap ? -1.4 : -0.6, 0, 0.1); S_('elR', snap ? -0.1 : -1.6); S_('wrR', snap ? -0.9 : 0.6); S_('shL', -0.5, 0, 0.4); S_('elL', -1.0); }
      else if (!snap) { S_('shR', -0.9, 0, 0.3); S_('shL', -0.9, 0, -0.3); S_('elR', -1.8); S_('elL', -1.8); S_('wrR', 0.5); S_('wrL', 0.5); }
      else { S_('shR', -1.5, 0, 0.2); S_('shL', -1.5, 0, -0.2); S_('elR', -0.12); S_('elL', -0.12); S_('wrR', -0.7); S_('wrL', -0.7); } p.rate = 30; break; }
    case 'boxout': legs(-0.55, 0.75, -0.55, 0.75, 0.45); p.y = -0.14; S_('hips', 0.25); S_('spine', 0.22); S_('chest', 0.05); S_('neck', -0.35); S_('shR', -0.4, 0, -1.2); S_('shL', -0.4, 0, 1.2); S_('elR', -1.2); S_('elL', -1.2); S_('wrR', 0.3); S_('wrL', 0.3); p.rate = 18; break;
    case 'catch': S_('shR', -1.2, 0, 0.2); S_('shL', -1.2, 0, -0.2); S_('elR', -1.2); S_('elL', -1.2); S_('wrR', 0.5); S_('wrL', 0.5); S_('neck', -0.1);
      if (o.v === 1) { S_('shR', -2.4, 0, 0.18); S_('shL', -2.4, 0, -0.18); S_('elR', -0.6); S_('elL', -0.6); S_('neck', -0.3); }      /* reaching up for a high one */
      else if (o.v === 2) { S_('shR', -1.3, 0, -0.75); S_('elR', -0.4); S_('shL', -0.7, 0, -0.1); S_('elL', -1.4); S_('chest', 0, -0.3, 0); }      /* one hand, out to the side */
      break;
    case 'call': armsDown(); S_('shR', -2.85, 0, -0.2); S_('elR', -0.3); S_('wrR', 0.4 + Math.sin(t * 14) * 0.4); S_('neck', -0.1); break;
    case 'move': {   // each dribble move has its own shape
      const s = o.side || 0, k = o.kind || 'cross', u = clamp(o.u || 0, 0, 1), e = Math.sin(u * Math.PI);
      // a crossover in two beats. SET (first 30%): stay over the feet, dip a shoulder toward the ball side to sell it while
      // the ball hand pushes the ball low across the front. GO: the shoulders turn and the body leans into the new
      // direction, the receiving hand waits low by the lead knee, the other arm comes up to shield.
      const dS = s < 0 ? -1 : 1, set = u < 0.3, a = clamp(u / 0.3, 0, 1), b0 = clamp((u - 0.3) / 0.4, 0, 1), bb = b0 * b0 * (3 - 2 * b0);
      const hz = dS * (set ? 0.08 * a : lerp(0.08, -0.16, bb)), cy = dS * (set ? 0.22 * a : lerp(0.22, -0.32, bb)), out = h => h === 'L' ? 1 : -1, recv = dS > 0 ? 'L' : 'R', old = dS > 0 ? 'R' : 'L';
      p.y = -0.06 - 0.07 * Math.sin(Math.PI * Math.min(1, u * 1.3)); S_('hips', 0.06, 0, hz); S_('spine', 0.26, 0, hz * 0.5); S_('chest', 0.1, cy, 0); S_('neck', -0.3, -cy * 0.6, 0); legs(-0.6, 0.95, -0.6, 0.95, 0.28);
      S_('sh' + recv, -0.55, 0, out(recv) * 0.3); S_('el' + recv, -0.8); S_('wr' + recv, -0.35);
      S_('sh' + old, set ? -0.55 : -0.85, 0, -out(old) * (set ? 0.35 * a : 0.1)); S_('el' + old, set ? -0.6 : -1.3); S_('wr' + old, -0.3);
      if (k === 'tween') { legs(s > 0 ? -1.15 : -0.3, 1.0, s > 0 ? -0.3 : -1.15, 1.0, 0.3); p.y = -0.2; S_('spine', 0.4); }
      else if (k === 'behind') { S_('spine', 0.12); S_('chest', -0.05, -s * 0.5, 0); S_('shR', 0.75 * (s > 0 ? 1 : 0.2), 0, -0.35); S_('elR', -1.2); S_('shL', 0.75 * (s < 0 ? 1 : 0.2), 0, 0.35); S_('elL', -1.2); }
      else if (k === 'shammgod') {     // push the ball out with one hand (a long reach, selling that side), then the other hand rakes it back across
        p.y -= 0.04; if (set) { S_('sh' + old, -1.15, 0, out(old) * 0.45 * a); S_('el' + old, -0.25); S_('hips', 0.06, 0, dS * 0.14 * a); S_('spine', 0.3, 0, dS * 0.08 * a); }
        else S_('sh' + recv, -0.9 + 0.35 * bb, 0, out(recv) * lerp(-0.35, 0.3, bb));
      }
      else if (k === 'stepback' || k === 'moonwalk') { p.y = -0.1 + e * 0.12; legs(-0.3 - e * 0.5, 0.5 + e * 0.7, 0.35, 0.4, 0.18); S_('spine', -0.08); S_('chest', -0.1); S_('neck', -0.05); S_('hips', -0.12, 0, 0); }
      else if (k === 'hesi') { p.y = -0.04 + e * 0.05; legs(-0.2, 0.3, 0.1, 0.25, 0.14); S_('spine', 0.0); S_('chest', -0.05); S_('neck', 0.05); S_('shR', -1.3, 0, 0.1); S_('elR', -1.7); S_('shL', -1.1, 0, -0.2); S_('elL', -1.6); }
      else if (k === 'inout') {        // shoulders and the ball hand sell the cross, then come straight back
        const d = s > 0 ? 1 : -1; p.y = -0.15; legs(-0.7, 1.1, -0.7, 1.1, 0.3 + e * 0.1); S_('hips', 0.06, 0, -d * 0.2 * e); S_('chest', 0.12, -d * 0.55 * e, 0); S_('neck', -0.3, -d * 0.3 * e, 0); const h = o.hand === 'L' ? 'L' : 'R'; S_('sh' + h, -0.75, 0, -d * 0.7 * e); S_('el' + h, -0.9);
      }
      else if (k === 'killer') {       // the killer: low and wide, the whole upper body dips the wrong way first, then swings through
        const sw = set ? -a : lerp(-1, 1, bb); p.y = -0.15; legs(-0.8, 1.2, -0.8, 1.2, 0.4); S_('hips', 0.1, 0, -dS * 0.2 * sw); S_('spine', 0.34, 0, -dS * 0.1 * sw); S_('chest', 0.14, -dS * 0.35 * sw, 0); S_('neck', -0.4, dS * 0.2, 0);
      }
      else if (k === 'snatch') {       // snatch-back: a hop away while one arm yanks the ball home to the hip
        p.y = -0.08 + e * 0.15; legs(-0.25 - e * 0.35, 0.5 + e * 0.5, 0.25 + e * 0.15, 0.5 + e * 0.4, 0.16); S_('spine', -0.1); S_('chest', -0.12); S_('hips', -0.1); const h = o.hand === 'L' ? 'L' : 'R'; S_('sh' + h, 0.55 * e - 0.4 * (1 - e), 0, 0); S_('el' + h, -1.6);
      }
      else if (k === 'spin' || k === 'halfspin') { p.y = -0.15; legs(-0.6, 1.0, -0.2, 0.6, 0.15); S_('shR', -0.5, 0, 0.3); S_('elR', -1.8); S_('shL', -0.5, 0, -0.3); S_('elL', -1.8); S_('spine', 0.25); }
      p.rate = 26; break;
    }
    case 'stagger': {
      // sd: which way he bit (+1 his right, -1 his left), from the move that beat him; 0 = straight back (posterized, shoved)
      const D = o.dur || 1, sd = o.side === undefined ? 1 : o.side, sm = x => x * x * (3 - 2 * x), L = o.leg || 0.95;
      if (!o.fall) {
        // ANKLES, kept his feet: the weight goes to the outside leg, the inside knee buckles, the arms go out for balance,
        // then he turns back and scrambles to recover
        const e = sm(clamp(t / 0.18, 0, 1)) * (1 - sm(clamp((t - 0.3) / Math.max(0.2, D - 0.35), 0, 1))), r = sm(clamp((t - 0.2) / 0.35, 0, 1)) * (1 - sm(clamp((t - D + 0.25) / 0.25, 0, 1)));
        const out = sd > 0 ? 'R' : 'L', inn = sd > 0 ? 'L' : 'R', so = sd > 0 ? -1 : 1;
        p.y = -0.05 - 0.27 * e;
        S_('hips', 0.15 * e, -sd * 0.35 * r, -sd * 0.3 * e);
        S_('hp' + out, -0.3 * e, 0, so * 0.55 * e); S_('kn' + out, 0.35 * e + 0.2); S_('an' + out, 0.25 * e);
        S_('hp' + inn, -0.95 * e, 0, -so * 0.3 * e); S_('kn' + inn, 1.75 * e + 0.2); S_('an' + inn, 0.6 * e);    /* the inside knee caves in toward the other leg */
        S_('spine', 0.3 * e, 0, sd * 0.32 * e); S_('chest', 0.05, -sd * 0.45 * r, sd * 0.1 * e); S_('neck', -0.2, -sd * 0.55 * r, 0);
        S_('sh' + out, -0.5 * e, 0, so * 1.25 * e); S_('el' + out, -0.3); S_('wr' + out, 0.3 * e);
        S_('sh' + inn, -1.6 * e, 0, -so * 0.5 * e); S_('el' + inn, -0.6 * e - 0.2); S_('wr' + inn, 0.4 * e);
        p.rate = 24; break;
      }
      if (o.fall && o.kind && o.kind !== 'sit') {      // other ways to go down: 'face' (forward onto the hands and chest), 'spin' (twisted round onto a hip), 'flat' (laid out on the back, arms wide), 'knee' (to one knee, a hand down)
        const fT2 = 0.32, gT2 = Math.min(0.6, D * 0.4), f2 = sm(clamp(t / fT2, 0, 1)), g2 = sm(clamp((t - (D - gT2)) / gT2, 0, 1)), fl = -(L - 0.14), Q = { rate: 22 }; const Zq = (k, x, y, z) => { Q[k] = [x || 0, y || 0, z || 0]; };
        if (o.kind === 'face') { Q.y = fl + 0.06; Zq('hips', 1.35); Zq('spine', 0.12); Zq('chest', -0.1); Zq('neck', -0.55); Zq('hpR', 0.15, 0, -0.12); Zq('hpL', 0.05, 0, 0.14); Zq('knR', 0.25); Zq('knL', 0.6); Zq('shR', -2.5, 0, -0.5); Zq('shL', -2.3, 0, 0.6); Zq('elR', -1.2); Zq('elL', -1.0); }
        else if (o.kind === 'flat') { Q.y = fl + 0.02; Zq('hips', -1.45); Zq('spine', -0.05); Zq('neck', 0.2); Zq('hpR', 0.1, 0, -0.25); Zq('hpL', -0.25, 0, 0.3); Zq('knR', 0.2); Zq('knL', 0.9); Zq('shR', -0.3, 0, -1.35); Zq('shL', -0.2, 0, 1.4); Zq('elR', -0.3); Zq('elL', -0.5); }
        else if (o.kind === 'spin') { Q.y = fl + 0.05; Zq('hips', -0.35, 1.2 * (sd || 1), 0.75 * (sd || 1)); Zq('spine', 0.25, 0.3 * (sd || 1), 0); Zq('neck', 0, -0.6 * (sd || 1), 0); Zq('hpR', -1.1, 0, -0.2); Zq('hpL', -0.5, 0, 0.3); Zq('knR', 1.5); Zq('knL', 0.9); Zq('shR', -0.9, 0, -0.9); Zq('shL', 0.6, 0, 0.5); Zq('elR', -0.7); Zq('elL', -0.3); }
        else { Q.y = -0.42; Zq('hips', 0.25); Zq('spine', 0.4); Zq('chest', 0.15); Zq('neck', -0.35); Zq('hpR', -1.45); Zq('knR', 1.6); Zq('hpL', 0.05); Zq('knL', 1.75); Zq('anL', 0.5); Zq('shR', -0.9, 0, -0.2); Zq('elR', -0.4); Zq('shL', -0.4, 0, 0.3); Zq('elL', -1.0); }
        const dr = {}; for (const k in Q) dr[k] = Array.isArray(Q[k]) ? Q[k].map(v => v * f2) : Q[k]; dr.y = Q.y * f2 * f2; dr.rate = 22;
        const cr = { y: -0.38, rate: 22, hips: [0.2, 0, 0], hpR: [-1.3, 0, -0.1], hpL: [-1.3, 0, 0.1], knR: [1.9, 0, 0], knL: [1.9, 0, 0], anR: [-0.6, 0, 0], anL: [-0.6, 0, 0], spine: [0.45, 0, 0], chest: [0.15, 0, 0], neck: [-0.4, 0, 0], shR: [-0.6, 0, -0.2], shL: [-0.6, 0, 0.2], elR: [-0.8, 0, 0], elL: [-0.8, 0, 0] };
        const A0 = t < fT2 ? dr : Q, A1 = g2 < 0.5 ? blendPose(A0, cr, g2 * 2) : blendPose(cr, poseOf('idle', t, {}), (g2 - 0.5) * 2); for (const k in A1) p[k] = A1[k]; p.rate = 22; break;
      }
      // DOWN: legs go, he sits down hard on the side he bit to, posts a hand behind, watches the play, then gets up
      const fT = 0.3, gT = Math.min(0.55, D * 0.42), f = sm(clamp(t / fT, 0, 1)), g = sm(clamp((t - (D - gT)) / gT, 0, 1)), floor = -(L - 0.13);
      const post = sd === 0 ? 'both' : sd > 0 ? 'R' : 'L', other = sd > 0 ? 'L' : 'R';
      const sit = {}; const Z = (k, x, y, z) => { sit[k] = [x || 0, y || 0, z || 0]; };
      sit.y = floor; Z('hips', -0.05, 0, sd * 0.16); Z('hpR', -1.35, 0, -0.18); Z('hpL', -1.25, 0, 0.18); Z('knR', sd > 0 ? 0.35 : 0.9); Z('knL', sd > 0 ? 0.9 : 0.35); Z('anR', 0.35); Z('anL', 0.35);
      Z('spine', -0.3); Z('chest', -0.12, -sd * 0.3, 0); Z('neck', 0.15, sd * 0.6, 0);
      if (post === 'both') { Z('shR', 0.95, 0, -0.35); Z('shL', 0.95, 0, 0.35); Z('elR', -0.15); Z('elL', -0.15); Z('wrR', 1.0); Z('wrL', 1.0); }
      else { const so = post === 'R' ? -1 : 1; Z('sh' + post, 1.0, 0, so * 0.4); Z('el' + post, -0.12); Z('wr' + post, 1.0); Z('sh' + other, -0.65, 0, -so * 0.25); Z('el' + other, -1.0); Z('wr' + other, 0.2); }
      sit.rate = 22;
      // falling: the knees give first, the body goes down and back, the arms reach for the floor
      const drop = {}; for (const k in sit) drop[k] = Array.isArray(sit[k]) ? sit[k].map(v => v * f) : sit[k];
      drop.y = floor * f * f + (-0.12 * Math.sin(Math.PI * clamp(t / fT, 0, 1))); drop.knR = [1.3 * Math.sin(Math.PI * clamp(t / fT, 0, 1)) + sit.knR[0] * f]; drop.knL = [1.3 * Math.sin(Math.PI * clamp(t / fT, 0, 1)) + sit.knL[0] * f];
      // getting up: roll forward onto the feet into a crouch, then stand
      const crouch = { y: -0.38, rate: 22, hips: [0.2, 0, 0], hpR: [-1.3, 0, -0.1], hpL: [-1.3, 0, 0.1], knR: [1.9], knL: [1.9], anR: [-0.6], anL: [-0.6], spine: [0.45], chest: [0.15], neck: [-0.4], shR: [-0.6, 0, -0.2], shL: [-0.6, 0, 0.2], elR: [-0.8], elL: [-0.8] };
      for (const Q of [drop, crouch]) for (const k in Q) if (Array.isArray(Q[k])) Q[k] = [Q[k][0] || 0, Q[k][1] || 0, Q[k][2] || 0];
      const P0 = t < fT ? drop : sit, P1 = g < 0.5 ? blendPose(P0, crouch, g * 2) : blendPose(crouch, poseOf('idle', t, {}), (g - 0.5) * 2);
      for (const k in P1) p[k] = P1[k]; p.rate = 22; break;
    }
    case 'celeb': {
      const s = Math.sin(t * 9);
      switch (o.style) {
        case 'flexdown': legs(-0.9, 1.3, -0.9, 1.3, 0.38); p.y = -0.3; S_('spine', 0.4); S_('chest', 0.1); S_('neck', -0.3); S_('shR', -0.6, 0, -0.9); S_('elR', -2.0 + s * 0.1); S_('shL', -0.6, 0, 0.9); S_('elL', -2.0 - s * 0.1); S_('wrR', -0.5); S_('wrL', -0.5); break;      /* crab flex, low, screaming at the floor */
        case 'toosmall': legs(-0.8, 1.1, -0.6, 0.9, 0.16); p.y = -0.24; S_('spine', 0.7); S_('neck', -0.55); S_('shR', -0.75, 0, -0.1); S_('elR', -0.1); S_('wrR', 1.3 + s * 0.15); S_('shL', 0.1, 0, 0.2); S_('elL', -0.4); break;      /* hand flat by the knee: too small */
        case 'stare': armsDown(); S_('spine', 0.1); S_('chest', 0.12); S_('neck', 0.45); S_('shR', 0.15, 0, -0.25); S_('shL', 0.15, 0, 0.25); S_('elR', -0.1); S_('elL', -0.1); S_('hpR', 0, 0, -0.12); S_('hpL', 0, 0, 0.12); break;      /* stands over him and looks down */
        case 'pout': S_('shR', -0.25, 0, 0.5); S_('elR', -1.55); S_('shL', -0.25, 0, -0.5); S_('elL', -1.55); S_('spine', -0.1); S_('chest', -0.12); S_('neck', -0.2 + s * 0.04, 0.35, 0); S_('hpR', 0, 0, -0.1); S_('hpL', 0, 0, 0.14); break;      /* arms crossed, chin up, looking off */
        case 'shh': armsDown(); S_('shR', -1.3, 0, 0.35); S_('elR', -2.3); S_('wrR', 0.2); S_('neck', -0.05, s * 0.25, 0); S_('chest', -0.05); break;      /* finger to the lips, to the crowd */
        case 'rock': S_('shR', -0.9, 0, 0.5); S_('elR', -1.5); S_('shL', -0.9, 0, -0.5); S_('elL', -1.5); S_('chest', 0, s * 0.3, s * 0.1); S_('spine', 0, s * 0.12, 0); S_('neck', 0.3); break;      /* rock the baby */
        case 'nightnight': S_('shR', -1.5, 0, 0.6); S_('elR', -2.2); S_('shL', -1.4, 0, -0.5); S_('elL', -2.2); S_('neck', 0, 0, 0.45); S_('chest', 0, 0, 0.12); S_('spine', 0.05); break;      /* hands together by the cheek */
        case 'pound': { const b2 = Math.max(0, Math.sin(t * 12)); S_('shR', -0.9, 0, 0.5 - b2 * 0.2); S_('elR', -2.0 - b2 * 0.3); S_('shL', -0.2, 0, 1.2); S_('elL', -0.4); S_('chest', -0.2); S_('neck', -0.4); legs(-0.2, 0.3, -0.2, 0.3, 0.15); break; }      /* chest pound, head back */
        case 'shrug': S_('shR', -0.5, 0, -0.9); S_('elR', -1.6); S_('wrR', -1.0); S_('shL', -0.5, 0, 0.9); S_('elL', -1.6); S_('wrL', -1.0); S_('neck', 0, 0, s * 0.1); S_('chest', -0.05); break;
        case 'floor': { const b2 = Math.max(0, Math.sin(t * 10)); legs(-0.9, 1.2, -0.9, 1.2, 0.2); p.y = -0.3; S_('spine', 0.6); S_('neck', -0.5); S_('shR', -0.9 - b2 * 0.2, 0, -0.2); S_('shL', -0.9 - b2 * 0.2, 0, 0.2); S_('elR', -0.3); S_('elL', -0.3); S_('wrR', 0.8); S_('wrL', 0.8); break; }      /* slaps the floor */
        case 'shimmy': { const w2 = Math.sin(t * 15); armsDown(); S_('shR', -0.45, 0, -0.45); S_('elR', -1.5); S_('shL', -0.45, 0, 0.45); S_('elL', -1.5); S_('chest', 0.05, w2 * 0.38, 0); S_('spine', 0.12, -w2 * 0.1, 0); S_('neck', -0.1, -w2 * 0.22, 0); legs(-0.25, 0.4, -0.25, 0.4, 0.16); p.y = -0.06; break; }      /* shoulders shake */
        case 'wag': armsDown(); S_('shR', -1.9, 0, -0.1); S_('elR', -1.2); S_('wrR', 0, 0, s * 0.7); S_('neck', 0, s * 0.2, 0); S_('chest', -0.06); break;      /* finger wag: not in here */
        case 'airflex': S_('shR', -0.2, 0, -1.55); S_('elR', -2.3); S_('shL', -0.2, 0, 1.55); S_('elL', -2.3); S_('wrR', -0.6); S_('wrL', -0.6); S_('chest', -0.25); S_('neck', -0.35); S_('hpR', -0.9, 0, -0.15); S_('knR', 1.5); S_('hpL', -0.5, 0, 0.15); S_('knL', 1.2); break;      /* double bicep in the air, knees tucked */
        case 'greenbean': { const w2 = Math.sin(t * 6); S_('shR', -3.0, 0, 0.18); S_('shL', -3.0, 0, -0.18); S_('elR', -0.15); S_('elL', -0.15); S_('hips', 0, 0, w2 * 0.2); S_('spine', 0, 0, -w2 * 0.28); S_('chest', 0, 0, w2 * 0.2); S_('neck', 0, 0, -w2 * 0.15); S_('hpR', 0, 0, -0.02); S_('hpL', 0, 0, 0.02); p.y = 0.02 * Math.abs(w2); break; }      /* long and thin, hands together overhead, swaying like a stalk */
        case 'greengiant': { const st2 = Math.max(0, Math.sin(t * 4)); S_('shR', -0.25, 0, -0.75); S_('elR', -1.75); S_('wrR', 0.4); S_('shL', -0.25, 0, 0.75); S_('elL', -1.75); S_('wrL', 0.4); S_('spine', -0.16); S_('chest', -0.2); S_('neck', -0.25); S_('hpR', -0.5 * st2, 0, -0.28); S_('knR', 0.9 * st2); S_('hpL', 0, 0, 0.28); p.y = 0.02; break; }      /* fists on the hips, chest out, a slow stomp */
        case 'iceveins': armsDown(); S_('shL', -1.35, 0, 0.1); S_('elL', -0.15); S_('wrL', 0.2); S_('shR', -1.15, 0, 0.75); S_('elR', -1.35 + 0.12 * Math.max(0, s)); S_('wrR', 0.5); S_('neck', 0.3, 0.2, 0); S_('chest', 0.05, 0.12, 0); break;      /* one arm out, two fingers tapping the forearm */
        case 'fentlean': legs(-0.15, 0.55, -0.1, 0.5, 0.12); p.y = -0.06; S_('hips', 0.5); S_('spine', 0.75); S_('chest', 0.45); S_('neck', 0.6 + 0.03 * s); S_('shR', -1.3, 0, -0.08); S_('elR', -0.12); S_('shL', -1.25, 0, 0.08); S_('elL', -0.12); S_('wrR', 0.2); S_('wrL', 0.2); p.rate = 8; break;      /* folded at the waist, arms hanging, frozen there */
        case 'goggles': armsDown(); S_('shR', -1.75, 0, -0.5); S_('elR', -2.3); S_('wrR', 0.2); S_('shL', -1.75, 0, 0.5); S_('elL', -2.3); S_('wrL', 0.2); S_('neck', 0, 0.35 * Math.sin(t * 3), 0); S_('spine', -0.06); legs(-0.1, 0.2, -0.1, 0.2, 0.14); break;      /* three goggles: circles over both eyes, looking round at everybody */
        case 'bow': { const b2 = clamp(Math.sin(t * 2.6), 0, 1); armsDown(); S_('hips', 0.15 + b2 * 0.5); S_('spine', 0.2 + b2 * 0.55); S_('neck', -0.2 + b2 * 0.3); S_('shR', -0.4 - b2 * 0.3, 0, -0.9 + b2 * 0.5); S_('elR', -0.6 - b2 * 0.9); S_('shL', 0.5, 0, 0.7); S_('elL', -0.3); break; }      /* take a bow: one arm sweeps across, the other out behind */
        case 'callme': armsDown(); S_('shR', -1.5, 0, -0.6); S_('elR', -2.35); S_('wrR', 0, 0, 0.5 + s * 0.12); S_('neck', 0, 0, -0.22); S_('shL', -0.3, 0, 0.9); S_('elL', -0.2); S_('wrL', 1.2); S_('hips', 0, 0.15, 0); break;      /* phone to the ear, other hand waving them off */
        case 'pour40': armsDown(); S_('shR', -1.2, 0, -0.75); S_('elR', -0.5); S_('wrR', 0, 0, 1.3 + 0.1 * s); S_('neck', 0.5, -0.25, 0); S_('chest', 0.12, 0, 0.08); S_('spine', 0.1); S_('shL', -0.5, 0, -0.45); S_('elL', -1.6); break;      /* arm out, wrist tipped over, head down, the other hand on the heart */
        case 'salute': S_('shR', -0.7, 0, -1.25); S_('elR', -2.3); S_('wrR', 0.2); S_('shL', 0.05, 0, 0.08); S_('spine', -0.05); S_('chest', -0.08); S_('neck', -0.05); break;
        case 'count': S_('shR', -1.0, 0, 0.3); S_('elR', -1.4 + s * 0.3); S_('wrR', s * 0.8); S_('shL', -1.0, 0, -0.3); S_('elL', -1.4 - s * 0.3); S_('wrL', -s * 0.8); S_('chest', -0.1); S_('neck', 0.25); break;
        case 'eagle': S_('shR', 0, 0, -1.4 + s * 0.5); S_('shL', 0, 0, 1.4 - s * 0.5); S_('wrR', s * 0.5); S_('wrL', s * 0.5); S_('hpL', -1.2); S_('knL', 1.6); S_('chest', -0.2); S_('neck', -0.3); p.y = 0.03 * s; break;
        default: S_('shR', -0.2, 0, -1.55); S_('elR', -2.2 + s * 0.15); S_('wrR', -0.6); S_('shL', -0.2, 0, 1.55); S_('elL', -2.2 - s * 0.15); S_('wrL', -0.6); S_('spine', -0.08); S_('chest', -0.15); S_('neck', -0.3);
      }
      break;
    }
    case 'sulk': armsDown(); S_('spine', 0.12); S_('chest', 0.18); S_('neck', 0.55); S_('shR', 0.1, 0, -0.05); S_('shL', 0.1, 0, 0.05); S_('hpR', 0, 0, -0.05); break;
    case 'cheer': { const s = Math.sin(t * 8 + (o.ph || 0)); S_('shR', -2.7, 0, -0.3 + s * 0.2); S_('shL', -2.7, 0, 0.3 - s * 0.2); S_('elR', -0.5); S_('elL', -0.5); S_('wrR', s * 0.6); S_('wrL', -s * 0.6); S_('chest', -0.1); S_('neck', -0.2); p.y = 0.04 * Math.max(0, s); S_('anR', Math.max(0, s) * 0.6); S_('anL', Math.max(0, s) * 0.6); break; }
    case 'beg': { const s = Math.sin(t * 3 + (o.ph || 0)); S_('shR', -1.1, 0, 0.1); S_('elR', -0.9 + s * 0.15); S_('wrR', 1.0); S_('shL', 0.1, 0, 0.15); S_('spine', 0.2); S_('chest', 0.15); S_('neck', -0.05 + s * 0.05); p.y = -0.05; legs(-0.25, 0.3, -0.25, 0.3); break; }
    case 'dance': { const b = t * 5.7 + (o.ph || 0), s = Math.sin(b), c = Math.cos(b), s2 = Math.sin(b * 2); p.y = -0.07 + 0.05 * Math.abs(s2); S_('hips', 0, s * 0.35, s * 0.14); S_('spine', 0.05, -s * 0.15, -s * 0.06); S_('chest', 0.06, -s * 0.3, -s * 0.1); S_('neck', 0.1 * s2, s * 0.25, 0);
      S_('shR', -1.2 - c * 0.9, 0, -0.5 + s * 0.3); S_('elR', -1.3 + s * 0.5); S_('wrR', s2 * 0.6); S_('shL', -1.2 + c * 0.9, 0, 0.5 + s * 0.3); S_('elL', -1.3 - s * 0.5); S_('wrL', -s2 * 0.6);
      S_('hpR', -0.25 - Math.max(0, s) * 0.5, 0, -0.15); S_('knR', 0.4 + Math.max(0, s) * 0.8); S_('anR', Math.max(0, s) * 0.5); S_('hpL', -0.25 - Math.max(0, -s) * 0.5, 0, 0.15); S_('knL', 0.4 + Math.max(0, -s) * 0.8); S_('anL', Math.max(0, -s) * 0.5); p.rate = 20; break; }
    case 'warm': { const s = Math.sin(t * 2 + (o.ph || 0)); S_('shR', -1.25, 0, 0.15); S_('shL', -1.25, 0, -0.15); S_('elR', -0.5 + s * 0.08); S_('elL', -0.5 - s * 0.08); S_('wrR', 0.9); S_('wrL', 0.9); S_('spine', 0.1); S_('chest', 0.1); p.y = -0.03; legs(-0.15, 0.2, -0.15, 0.2); break; }
    case 'loco': {
      // walking around: one motion that blends walk → jog → sprint by real speed (o.v, m/s); legs come from the IK layer.
      // o.swag (0..1) turns the walk into a street walk: laid back with a slight constant side lean, shoulders that roll,
      // a head that leads and nods on the beat, loose arms that drag (shoulder → elbow → wrist), low bounce, hips that drop
      const v = o.v || 0, k = clamp((v - 1.4) / 4.6, 0, 1), still = clamp(v / 1.0, 0, 1), ph = o.ph || 0, s = Math.sin(ph), c = Math.cos(ph);
      const sw = (o.swag || 0) * (1 - clamp((v - 2.6) / 1.6, 0, 1)) * still;            // swag fades out as he breaks into a run
      const amp = (0.32 + 0.7 * k) * still * (1 - 0.35 * sw), lag1 = Math.sin(ph - 0.45 * sw), lag2 = Math.sin(ph - 0.9 * sw);
      const armR = 1 + 0.25 * sw, armL = 1 - 0.4 * sw;                                    // one arm swings, the other mostly hangs
      S_('shR', s * amp * armR, 0, -(0.07 + 0.06 * k) - 0.12 * sw); S_('shL', -s * amp * armL, 0, 0.07 + 0.06 * k + 0.1 * sw);
      S_('elR', -(0.18 + 1.25 * k) - 0.2 * sw - Math.max(0, -lag1) * (0.15 + 0.3 * k + 0.25 * sw) * still); S_('elL', -(0.18 + 1.25 * k) - 0.3 * sw - Math.max(0, lag1) * (0.15 + 0.3 * k) * still);
      S_('wrR', -0.12 - 0.15 * k - 0.25 * sw + lag2 * 0.3 * sw, 0, 0); S_('wrL', -0.12 - 0.15 * k - 0.35 * sw);
      const lean = (0.03 + 0.24 * k) * still - 0.09 * sw, tw = s * (0.1 + 0.12 * k + 0.12 * sw) * still, nod = Math.max(0, Math.cos(2 * ph)) * 0.07 * sw;
      S_('hips', 0, -tw * (0.7 + 0.4 * sw), s * 0.07 * sw);                              // hips turn more and drop on the swinging side
      S_('spine', lean * 0.6, 0, -0.035 * sw);                                            // a little back, a little to one side, the whole time
      S_('chest', lean * 0.4, tw, -s * 0.06 * sw);                                        // shoulders roll with the step
      S_('neck', -lean * 0.9 - 0.06 * sw + nod, -tw * 0.8, 0.03 * sw); S_('head', -0.02 - 0.05 * sw);
      p.y = (-0.012 - 0.03 * k + (0.028 * (1 - 0.6 * sw)) * Math.abs(c) * (0.5 + 0.5 * k)) * still;
      S_('hpR', -s * 0.5 * still); S_('hpL', s * 0.5 * still); S_('knR', 0.2 + 0.6 * Math.max(0, -c) * still); S_('knL', 0.2 + 0.6 * Math.max(0, c) * still);
      p.rate = 14; break;
    }
    case 'gait': walkPose(p, o); break;
    case 'hold': p.y = -0.1; legs(-0.45, 0.7, -0.35, 0.6, 0.14); S_('spine', 0.2); S_('chest', 0.08); S_('neck', -0.15); S_('shR', -0.55, 0, 0.12); S_('elR', -1.7); S_('wrR', 0.3); S_('shL', -0.65, 0, -0.28); S_('elL', -1.5); S_('wrL', 0.3); p.rate = 18; break;   /* triple threat: ball at the hip, both hands on it */
    case 'knees': { const br = Math.sin(t * 4.2), up = (t % 7) < 1.4 ? Math.sin(Math.PI * (t % 7) / 1.4) : 0;      /* gassed at a dead ball: bent over, hands on the knees, breathing hard, now and then a look up the floor */
      legs(-0.42, 0.42, -0.42, 0.42, 0.12); p.y = -0.07; S_('hips', 0.5); S_('spine', 0.42 + br * 0.04); S_('chest', 0.16 + br * 0.03); S_('neck', -0.15 - 0.55 * up);
      S_('shR', -0.62, 0, 0.08); S_('elR', -0.12); S_('wrR', 0.5); S_('shL', -0.62, 0, -0.08); S_('elL', -0.12); S_('wrL', 0.5); p.rate = 10; break; }
    case 'sprint': runPose(p, o); break;
    case 'clip': { const w = Math.sin(t * 18); S_('spine', 0.16); S_('chest', 0.06); S_('neck', 0.22, 0.25, 0);      /* the barber: clippers at the head in front of him, the other hand steadying it */
      S_('shR', -1.15, 0.2, -0.15); S_('elR', -1.35); S_('wrR', 0.25 + w * 0.22); S_('shL', -0.95, -0.2, 0.25); S_('elL', -1.0); S_('wrL', -0.2); S_('hpR', -0.05, 0, -0.08); S_('hpL', 0.05, 0, 0.08); break; }
    case 'fitlean': { const b = Math.sin(t * 1.6) * 0.015; S_('hips', 0, 0.1, 0.09); S_('spine', 0.02, 0, -0.07); S_('chest', 0.04 + b, 0.06, -0.04); S_('neck', -0.04, 0.18, 0.1);
      S_('hpR', 0.02, 0, -0.14); S_('knR', 0.04); S_('anR', -0.04); S_('hpL', -0.22, 0, 0.02); S_('knL', 0.42); S_('anL', -0.12, 0, 0);
      S_('shR', 0.25, 0, -0.32); S_('elR', -0.85); S_('wrR', 0.2); S_('shL', 0.05, 0, 0.12); S_('elL', -0.2); S_('wrL', -0.1); break; }
    case 'fitcross': { const b = Math.sin(t * 1.6) * 0.012; S_('hpR', 0, 0, -0.13); S_('hpL', 0, 0, 0.13); S_('anR', 0, 0, 0.13); S_('anL', 0, 0, -0.13); S_('spine', -0.02); S_('chest', -0.06 + b); S_('neck', -0.14);
      S_('shR', -0.7, 0.8, 0.1); S_('elR', -1.75); S_('wrR', 0.1); S_('shL', -0.65, -0.8, -0.1); S_('elL', -1.75); S_('wrL', -0.1); break; }
    case 'fithips': { const b = Math.sin(t * 1.6) * 0.012; S_('hpR', 0, 0, -0.16); S_('hpL', 0, 0, 0.16); S_('anR', 0, 0, 0.16); S_('anL', 0, 0, -0.16); S_('chest', -0.05 + b); S_('neck', -0.1);
      S_('shR', 0.35, 0.6, -0.7); S_('elR', -1.5); S_('wrR', 0.2); S_('shL', 0.35, -0.6, 0.7); S_('elL', -1.5); S_('wrL', -0.2); break; }
    case 'sit': p.y = -0.42 * (o.leg || 1); S_('hpR', -1.5, 0, -0.1); S_('hpL', -1.5, 0, 0.1); S_('knR', 1.5); S_('knL', 1.5); S_('shR', -0.4); S_('shL', -0.4); S_('elR', -0.9); S_('elL', -0.9); S_('spine', 0.05); S_('chest', 0.06); break;
  }
  // LT on defense: body up. Lower, wider, the lead hand on his hip, the other arm out for the ball
  if (o.screen) {      // a set screen: feet wide, knees bent, arms crossed tight on the chest
    const ad = (k, x, y, z) => { const v = p[k] || (p[k] = [0, 0, 0]); v[0] += x || 0; v[1] += y || 0; v[2] += z || 0; };
    ad('knR', 0.3); ad('knL', 0.3); ad('hpR', -0.2, 0, -0.16); ad('hpL', -0.2, 0, 0.16); ad('spine', 0.1); p.y = (p.y || 0) - 0.07;
    p.shR = [-0.75, 0, 0.55]; p.elR = [-1.75, 0, 0]; p.wrR = [0, 0, 0]; p.shL = [-0.75, 0, -0.55]; p.elL = [-1.75, 0, 0]; p.wrL = [0, 0, 0]; p.rate = Math.max(p.rate || 16, 20);
    if (o.screen === 2) { ad('knR', 0.22); ad('knL', 0.22); ad('hpR', -0.16); ad('hpL', -0.16); ad('spine', 0.2, 0.35, 0); ad('neck', -0.15, -0.3, 0); p.y -= 0.07; p.shR = [-1.05, 0, 0.35]; p.elR = [-1.9, 0, 0]; p.shL = [-0.35, 0, -0.3]; p.elL = [-1.5, 0, 0]; }      /* hard: lower, a shoulder turned into him, forearm braced */
    else if (o.screen === 3) { ad('knR', -0.18); ad('knL', -0.18); ad('spine', -0.08, -0.3, 0); p.y += 0.05; p.shR = [-0.25, 0, 0.3]; p.elR = [-1.2, 0, 0]; p.shL = [-1.6, 0, -0.5]; p.elL = [-0.7, 0, 0]; }      /* soft: tall, half open to the rim, a hand already up for the slip */
  }
  if (o.scrR) {      // the defender on a screen: fighting over, sliding under, or stuck on it
    const ad = (k, x, y, z) => { const v = p[k] || (p[k] = [0, 0, 0]); v[0] += x || 0; v[1] += y || 0; v[2] += z || 0; };
    if (o.scrR === 'fight') { ad('spine', 0.3, 0.5, 0); ad('chest', 0.1, 0.25, 0); ad('neck', -0.2, -0.45, 0); ad('knR', 0.2); ad('knL', 0.2); p.shR = [-2.2, 0, 0.3]; p.elR = [-0.9, 0, 0]; p.wrR = [0.5, 0, 0]; p.shL = [0.5, 0, 0.5]; p.elL = [-0.6, 0, 0]; }      /* shoulder down, arm swims over the top */
    else if (o.scrR === 'under') { ad('knR', 0.35); ad('knL', 0.35); ad('hpR', -0.3); ad('hpL', -0.3); ad('spine', 0.22, -0.3, 0); p.y = (p.y || 0) - 0.08; p.shL = [-1.1, 0, 0.9]; p.elL = [-0.4, 0, 0]; p.shR = [-0.4, 0, -0.5]; p.elR = [-1.0, 0, 0]; }      /* low, a hand out feeling for the screen */
    else { ad('spine', -0.22); ad('chest', -0.15); ad('neck', 0.2); p.shR = [-1.3, 0, -0.5]; p.elR = [-1.6, 0, 0]; p.shL = [-1.3, 0, 0.5]; p.elL = [-1.6, 0, 0]; }      /* stuck: rocked back, arms up between them */
    p.rate = Math.max(p.rate || 16, 24); }
  if (o.jolt) {      // contact: the same idea as the hit layer, small and short. The trunk takes it, the head lags, the knees give a little; the feet stay where they are
    const J = o.jolt, jt = J.t || 0, sm = x => x * x * (3 - 2 * x), e = sm(clamp(jt / 0.07, 0, 1)) * (1 - sm(clamp((jt - 0.1) / 0.38, 0, 1))), pw = (J.pw || 1) * 0.55, ad = (k, x, y, z) => { const v = p[k] || (p[k] = [0, 0, 0]); v[0] += x || 0; v[1] += y || 0; v[2] += z || 0; };
    ad('chest', J.fb * 0.3 * pw * e, J.tw * 0.55 * pw * e, 0); ad('spine', J.fb * 0.14 * pw * e, J.tw * 0.25 * pw * e, -J.tw * 0.1 * pw * e); ad('neck', -J.fb * 0.3 * pw * e, -J.tw * 0.4 * pw * e, 0); ad('hips', 0, J.tw * 0.2 * pw * e, 0); ad('knR', 0.12 * pw * e); ad('knL', 0.12 * pw * e); p.y = (p.y || 0) - 0.02 * pw * e; }
  if (anim === 'stagger' && o.hit) {
    // HIT LAYER: the same stumble or fall, driven by where and how hard he was hit. The chest turns with the push first,
    // the head lags the other way, the hips follow a beat later, each leg goes its own way, and on the floor he bounces
    // once and settles instead of freezing. tw: sideways part of the push (+ = toward his left), fb: + pushed from behind,
    // pw: how hard, s1 / s2: this fall's own randomness (which leg kicks, which knee drops).
    const H = o.hit, D = o.dur || 1, sm = x => x * x * (3 - 2 * x), ad = (k, x, y, z) => { const v = p[k] || (p[k] = [0, 0, 0]); v[0] += x || 0; v[1] += y || 0; v[2] += z || 0; };
    const e1 = sm(clamp(t / 0.1, 0, 1)) * (1 - sm(clamp((t - 0.16) / 0.5, 0, 1))), e2 = sm(clamp((t - 0.09) / 0.16, 0, 1)) * (1 - sm(clamp((t - 0.34) / 0.55, 0, 1))), pw = H.pw || 1, tw = H.tw || 0, fb = H.fb || 0;
    ad('chest', fb * 0.26 * pw * e1, tw * 0.62 * pw * e1, 0); ad('spine', fb * 0.12 * pw * e1, tw * 0.3 * pw * e1, -tw * 0.1 * pw * e1); ad('neck', -fb * 0.34 * pw * e1, -tw * 0.5 * pw * e1 + tw * 0.4 * pw * e2, 0);
    ad('hips', 0, tw * 0.5 * pw * e2, tw * 0.08 * pw * e2);
    // arms: the one on the side he was hit from is thrown across the body, the other flies up and out
    { const near = tw > 0 ? 'R' : 'L', far = tw > 0 ? 'L' : 'R', sn = tw > 0 ? -1 : 1, m = Math.max(Math.abs(tw), Math.abs(fb) * 0.6) * pw; ad('sh' + near, -0.35 * m * e1, 0, -sn * 0.55 * m * e1); ad('el' + near, -0.4 * m * e1); ad('sh' + far, -0.75 * m * e1, 0, sn * 0.45 * m * e1); ad('wr' + far, 0.4 * m * e1); }
    // legs, each by itself: one catches the weight out to the side, the other comes off the floor
    { const lead = tw > 0 ? 'L' : 'R', trail = tw > 0 ? 'R' : 'L', sl = lead === 'L' ? 1 : -1, s1 = H.s1 || 0; ad('hp' + lead, -0.12 * pw * e2, 0, sl * 0.3 * Math.abs(tw) * pw * e2); ad('kn' + lead, 0.25 * pw * e2); ad('hp' + trail, (-0.3 - 0.25 * Math.abs(s1)) * pw * e2 * (fb < 0 ? 1 : -0.6), 0, 0); ad('kn' + trail, (0.35 + 0.3 * Math.abs(s1)) * pw * e2); }
    if (o.fall) {      // on the floor: one bounce, then the loose bits settle (until he starts to get up)
      const gT = Math.min(0.6, D * 0.4), up = sm(clamp((t - (D - gT)) / gT, 0, 1)), tg = t - 0.32, grd = tg > 0 ? sm(clamp(tg / 0.3, 0, 1)) * (1 - up) : 0, s1 = H.s1 || 0, s2 = H.s2 || 0;
      if (tg > 0 && tg < 0.6) p.y = (p.y || 0) + 0.07 * pw * Math.abs(Math.sin(tg * 13)) * Math.exp(-tg * 7) * (1 - up);
      const kd = s2 > 0 ? 'R' : 'L'; ad('kn' + kd, 0.3 * Math.abs(s2) * grd); ad('hp' + kd, 0, 0, (kd === 'R' ? -1 : 1) * 0.22 * Math.abs(s2) * grd); ad('neck', 0, 0.3 * s1 * grd, 0.12 * s2 * grd);
      ad('shR', 0, 0, -0.14 * s1 * grd); ad('shL', 0, 0, 0.14 * s2 * grd); ad('hips', 0, tw * 0.18 * grd, 0); ad('spine', 0, tw * 0.12 * grd, 0);
      const br = Math.sin(t * 5.5) * 0.03 * grd; ad('chest', br); ad('spine', br * 0.5);      /* winded */
    }
  }
  if (o.dv || o.ov || o.jab) {      // small upper-body and footwork pools so standing players are not all doing the same thing
    const to = (k2, x, y, z, w) => { const v = p[k2] || (p[k2] = [0, 0, 0]); v[0] = lerp(v[0], x, w); v[1] = lerp(v[1], y, w); v[2] = lerp(v[2], z, w); };
    if (o.dv && anim === 'slide') {      // off-ball defensive hands: 1 one high one low, 2 both wide and low, 3 an arm in the passing lane
      if (o.dv === 1) { to('shR', -2.2, 0, -0.2, 0.8); to('elR', -0.4, 0, 0, 0.8); to('shL', -0.5, 0, 0.9, 0.8); to('elL', -0.6, 0, 0, 0.8); }
      else if (o.dv === 2) { to('shR', -0.7, 0, -1.1, 0.8); to('shL', -0.7, 0, 1.1, 0.8); to('elR', -0.5, 0, 0, 0.8); to('elL', -0.5, 0, 0, 0.8); to('wrR', 0.6, 0, 0, 0.8); to('wrL', 0.6, 0, 0, 0.8); }
      else if (o.dv === 3) { to('shL', -1.45, 0, 1.35, 0.8); to('elL', -0.1, 0, 0, 0.8); to('shR', -0.9, 0, -0.3, 0.8); to('elR', -1.3, 0, 0, 0.8); to('chest', 0.1, 0.25, 0, 0.6); } }
    if (o.ov && anim === 'idle') { const w = clamp(Math.min((o.ovT || 0) / 0.3, (2.4 - (o.ovT || 0)) / 0.3), 0, 1);      // off the ball: 1 a hand up for it, 2 clapping for it, 3 pointing where to go
      if (w > 0) { if (o.ov === 1) { to('shR', -2.8, 0, -0.2, w); to('elR', -0.3, 0, 0, w); to('wrR', 0.4 + Math.sin(t * 12) * 0.3, 0, 0, w); }
        else if (o.ov === 2) { const c2 = Math.abs(Math.sin(t * 9)) * 0.35; to('shR', -1.1, 0, 0.45 - c2, w); to('shL', -1.1, 0, -0.45 + c2, w); to('elR', -1.3, 0, 0, w); to('elL', -1.3, 0, 0, w); }
        else { to('shR', -1.5, 0, -0.55, w); to('elR', -0.1, 0, 0, w); to('neck', 0, -0.3, 0, w * 0.6); } } }
    if (o.jab && anim === 'hold') { const j = Math.abs(o.jab), sd = o.jab > 0 ? 'R' : 'L', sg = o.jab > 0 ? 1 : -1, hv = p['hp' + sd] || (p['hp' + sd] = [0, 0, 0]), kv = p['kn' + sd] || (p['kn' + sd] = [0, 0, 0]);      // triple threat: a jab step, alternating feet
      hv[0] -= 0.55 * j; kv[0] += 0.35 * j; const sp2 = p.spine || (p.spine = [0, 0, 0]); sp2[0] += 0.12 * j; const ch = p.chest || (p.chest = [0, 0, 0]); ch[1] -= 0.2 * sg * j; p.y = (p.y || 0) - 0.04 * j; }
  }
  // getting a hand on a loose ball. reachL: closing on it, down and reaching with the hand on its side. grab: the moment
  // he has it: a scoop off the floor (knees, both hands down, then up to the chest), a two-hand catch, or a board up high
  // pulled down to the chin
  if (o.reachL && !o.dive) { const k = o.reachL.k, sd = o.reachL.side > 0 ? 'R' : 'L', ad = (k2, x, y, z) => { const v = p[k2] || (p[k2] = [0, 0, 0]); v[0] += (x || 0) * k; v[1] += (y || 0) * k; v[2] += (z || 0) * k; };
    ad('spine', 0.3 + 0.2 * o.reachL.low); ad('chest', 0.1); ad('neck', -0.25); ad('knR', 0.3 * o.reachL.low); ad('knL', 0.3 * o.reachL.low); p.y = (p.y || 0) - 0.08 * k * o.reachL.low;
    const v = p['sh' + sd] || (p['sh' + sd] = [0, 0, 0]); v[0] = lerp(v[0], -1.15 + 0.35 * o.reachL.low, k); v[2] = lerp(v[2], (sd === 'R' ? -0.25 : 0.25), k); const e = p['el' + sd] || (p['el' + sd] = [0, 0, 0]); e[0] = lerp(e[0], -0.15, k); }
  if (o.grab) { const u = o.grab.u, h = o.grab.h, set = (k2, x, y, z, w) => { const v = p[k2] || (p[k2] = [0, 0, 0]); v[0] = lerp(v[0], x, w); v[1] = lerp(v[1], y, w); v[2] = lerp(v[2], z, w); };
    if (h < 0.38) { const w = 1 - u * u, sg = o.grab.side;      /* the scoop */
      set('spine', 0.75, 0, 0, w); set('chest', 0.2, 0.15 * sg, 0, w); set('neck', -0.5, 0, 0, w); set('hpR', -0.9, 0, -0.1, w); set('hpL', -0.9, 0, 0.1, w); set('knR', 1.3, 0, 0, w); set('knL', 1.3, 0, 0, w); p.y = lerp(p.y || 0, -0.3, w);
      set('shR', -0.95 + 0.6 * u, 0, 0.35, w * 1); set('shL', -0.95 + 0.6 * u, 0, -0.35, w); set('elR', -0.2 - 1.3 * u, 0, 0, Math.max(w, 0.5)); set('elL', -0.2 - 1.3 * u, 0, 0, Math.max(w, 0.5)); }
    else if (h > 0.95) { const w = 1 - Math.max(0, u - 0.7) / 0.3;      /* the board: both hands up, then down to the chin */
      set('shR', lerp(-2.85, -1.0, u), 0, 0.3, w); set('shL', lerp(-2.85, -1.0, u), 0, -0.3, w); set('elR', lerp(-0.25, -2.1, u), 0, 0, w); set('elL', lerp(-0.25, -2.1, u), 0, 0, w); set('neck', lerp(-0.35, 0.1, u), 0, 0, w); set('spine', lerp(-0.1, 0.18, u), 0, 0, w); }
    else { const w = 1 - u;      /* a catch at the chest */
      set('shR', -1.25, 0, 0.25, w); set('shL', -1.25, 0, -0.25, w); set('elR', -1.1, 0, 0, w); set('elL', -1.1, 0, 0, w); set('wrR', 0.5, 0, 0, w); set('wrL', 0.5, 0, 0, w); set('spine', 0.18, 0, 0, w); } }
  if (o.dive) {      // on the floor after a loose ball: laid out, both arms reaching
    const ad = (k, x, y, z) => { const v = p[k] || (p[k] = [0, 0, 0]); v[0] += x || 0; v[1] += y || 0; v[2] += z || 0; };
    p.hips = [1.15, 0, 0]; p.spine = [0.15, 0, 0]; p.neck = [-0.6, 0, 0]; p.shR = [-2.7, 0, 0.2]; p.shL = [-2.7, 0, -0.2]; p.elR = [-0.2, 0, 0]; p.elL = [-0.2, 0, 0]; p.hpR = [0.25, 0, -0.1]; p.hpL = [0.1, 0, 0.1]; p.knR = [0.3, 0, 0]; p.knL = [0.7, 0, 0]; p.y = -0.55; p.rate = 30; void ad; }
  if (o.box) {      // boxing out: sit into him, arms out wide and back to hold the space
    const ad = (k, x, y, z) => { const v = p[k] || (p[k] = [0, 0, 0]); v[0] += x || 0; v[1] += y || 0; v[2] += z || 0; };
    ad('knR', 0.42); ad('knL', 0.42); ad('hpR', -0.36, 0, -0.14); ad('hpL', -0.36, 0, 0.14); ad('spine', 0.26); ad('neck', -0.3); p.y = (p.y || 0) - 0.1;
    p.shR = [0.25, 0, -1.05]; p.elR = [-0.5, 0, 0]; p.wrR = [0, 0, 0]; p.shL = [0.25, 0, 1.05]; p.elL = [-0.5, 0, 0]; p.wrL = [0, 0, 0]; p.rate = Math.max(p.rate || 16, 22); }
  if (o.bodyUp) { const ad = (k, x, y, z) => { const v = p[k] || (p[k] = [0, 0, 0]); v[0] += x || 0; v[1] += y || 0; v[2] += z || 0; };
    ad('knR', 0.22); ad('knL', 0.22); ad('hpR', -0.16, 0, -0.05); ad('hpL', -0.16, 0, 0.05); ad('spine', 0.14); p.y = (p.y || 0) - 0.05;
    p.shR = [-1.2, 0, 0.12]; p.elR = [-0.35, 0, 0]; p.wrR = [0.45, 0, 0]; p.shL = [-0.85, 0, 0.8]; p.elL = [-0.55, 0, 0]; p.wrL = [0.2, 0, 0]; p.rate = Math.max(p.rate || 16, 22); }
  // LT on offense: posting up. Low and wide, the back into the defender, the off arm barred behind to hold him
  if (o.post) { const off = o.hand === 'L' ? 'R' : 'L', sg = off === 'R' ? -1 : 1; p.y = (p.y || 0) - 0.1;
    p.hpR = [-0.55, 0, -0.24]; p.knR = [0.95, 0, 0]; p.anR = [-0.3, 0, 0.1]; p.hpL = [-0.55, 0, 0.24]; p.knL = [0.95, 0, 0]; p.anL = [-0.3, 0, -0.1];
    p.spine = [0.36, 0, 0]; p.chest = [0.1, 0.22 * sg, 0]; p.neck = [-0.3, -0.5 * sg, 0];
    p['sh' + off] = [0.5, 0, 0.65 * sg]; p['el' + off] = [-1.4, 0, 0]; p['wr' + off] = [0.1, 0, 0]; p.rate = Math.max(p.rate || 16, 20);
    // backing him down has a beat: on each push the hips drop and drive back into him, the off arm swings to hold him off,
    // the shoulders rock, the head checks the rim over the shoulder
    const ph = o.postPh || 0, bmp = Math.pow(Math.max(0, Math.sin(ph * 2 * Math.PI)), 2), rk = Math.sin(ph * Math.PI);
    p.y -= 0.035 * bmp; p.spine[0] -= 0.14 * bmp; p.spine[2] = 0.08 * rk; p.chest[1] += 0.12 * rk; p.hpR[0] -= 0.12 * bmp; p.hpL[0] -= 0.12 * bmp; p.knR[0] += 0.12 * bmp; p.knL[0] += 0.12 * bmp;
    p['sh' + off][0] += 0.35 * bmp; p['sh' + off][2] += 0.15 * sg * bmp; p['el' + off][0] += 0.3 * bmp; p.neck[1] = -0.5 * sg + 0.25 * sg * Math.max(0, -rk); }
  // room to work: show-off dribbles on top of the standing dribble
  if (o.swag) { const ad = (k, x, y, z) => { const v = p[k] || (p[k] = [0, 0, 0]); v[0] += x || 0; v[1] += y || 0; v[2] += z || 0; }, tt = o.swT || 0, off = o.hand === 'L' ? 'R' : 'L', sg = off === 'R' ? -1 : 1, w = Math.sin(tt * 2.4), q = Math.sin(tt * 7);
    if (o.swag === 'rock') { p.y = (p.y || 0) + 0.04; ad('hips', 0, 0, w * 0.13); ad('spine', -0.1, 0, -w * 0.09); ad('chest', 0, w * 0.16, 0); ad('neck', 0.06 * Math.abs(w), 0, w * 0.06); p['sh' + off] = [-0.45, 0, sg * 0.36]; p['el' + off] = [-1.25 - 0.15 * w, 0, 0]; p['wr' + off] = [0.2, 0, 0]; }
    else if (o.swag === 'tween') { ad('hpR', -0.25, 0, -0.26); ad('hpL', -0.25, 0, 0.26); ad('knR', 0.45); ad('knL', 0.45); p.y = (p.y || 0) - 0.11; ad('spine', 0.22); ad('neck', -0.25); p['sh' + off] = [-0.5, 0, sg * 0.35]; p['el' + off] = [-0.9, 0, 0]; }
    else if (o.swag === 'behind') { p.y = (p.y || 0) + 0.03; ad('hips', -0.08); ad('spine', -0.16); ad('chest', -0.08, q * 0.08, 0); ad('neck', 0.05); p['sh' + off] = [0.35, 0, sg * 0.3]; p['el' + off] = [-0.7, 0, 0]; }
    else if (o.swag === 'yoyo') { ad('hips', 0, 0, -sg * 0.1); ad('spine', 0, 0, -sg * 0.14); ad('chest', 0, q * 0.16, 0); ad('neck', 0, -sg * 0.2, 0); p['sh' + off] = [0.1, 0, sg * 0.75]; p['el' + off] = [-1.7, 0, 0]; p['wr' + off] = [0.3, 0, 0]; }      /* off hand on the hip, shoulders shimmy */
    else if (o.swag === 'sizeup') { p.y = (p.y || 0) - 0.13; ad('knR', 0.5 + 0.14 * Math.max(0, q)); ad('knL', 0.5 + 0.14 * Math.max(0, -q)); ad('hpR', -0.35, 0, -0.14); ad('hpL', -0.35, 0, 0.14); ad('spine', 0.3); ad('neck', -0.3 + 0.07 * q); p['sh' + off] = [-1.0, 0, sg * 0.3]; p['el' + off] = [-0.9, 0, 0]; }
    else if (o.swag === 'wave') { p.y = (p.y || 0) + 0.04; ad('spine', -0.08); ad('neck', -0.12); p['sh' + off] = [-1.25, 0, sg * 0.25]; p['el' + off] = [-1.2 + 0.45 * Math.max(0, q), 0, 0]; p['wr' + off] = [0.9 * Math.max(0, q), 0, 0]; }      /* come on, guard me */
    p.rate = Math.max(p.rate || 16, 18); }
  // guarding the ball: sagging off (upright, a hand toward the ball, a hand in the lane, on the toes) or up close (a hand digging at the ball, a hand in his face)
  if (o.defMode) { const tt = o.swT || 0, bs = o.ballSide > 0 ? 'R' : 'L', os = bs === 'R' ? 'L' : 'R', sg = bs === 'R' ? -1 : 1, q = Math.sin(tt * 6), talk = (tt % 5.5) < 1.1;
    if (o.defMode === 'sag') { p.y = (p.y || 0) + 0.07 + 0.012 * q; const sp = p.spine || (p.spine = [0, 0, 0]); sp[0] -= 0.1; p['sh' + bs] = [-0.85, 0, sg * 0.25]; p['el' + bs] = [-0.25, 0, 0]; p['wr' + bs] = [0.5, 0, 0];
      p['sh' + os] = talk ? [-1.7, 0, -sg * 0.5] : [-0.2, 0, -sg * 1.15]; p['el' + os] = [talk ? -0.15 : -0.35, 0, 0]; }      /* now and then he points and calls it out */
    else { p.y = (p.y || 0) - 0.05; const sp = p.spine || (p.spine = [0, 0, 0]); sp[0] += 0.12; p['sh' + bs] = [-0.75 - 0.12 * Math.max(0, q), 0, sg * 0.15]; p['el' + bs] = [-0.45, 0, 0]; p['wr' + bs] = [0.7, 0, 0];
      p['sh' + os] = [-2.25, 0, -sg * 0.2]; p['el' + os] = [-0.85, 0, 0]; p['wr' + os] = [0.3, 0, 0]; }
    p.rate = Math.max(p.rate || 16, 20); }
  // off-ball defence by where your man is (FIBA: body low, hand and foot in the passing lane; help side: ball-you-man, pistols)
  if (o.offD) { const ad = (k, x, y, z) => { const v = p[k] || (p[k] = [0, 0, 0]); v[0] += x || 0; v[1] += y || 0; v[2] += z || 0; };
    const arm = (side, a, w) => { const sg = side === 'L' ? 1 : -1, k = clamp(Math.abs(a) / 1.57, 0, 1.3), out = clamp(sg * a / 1.57, -0.25, 1.2);      /* straight arm toward a heading: forward, then out to its own side */
      const tgt = [-1.45 * (1 - Math.min(1, k)) + (k > 1 ? 0.35 * (k - 1) / 0.3 : 0), 0, sg * 1.45 * Math.max(0, out)]; const v = p['sh' + side] || (p['sh' + side] = [0, 0, 0]); for (let i = 0; i < 3; i++) v[i] = lerp(v[i], tgt[i], w);
      const e = p['el' + side] || (p['el' + side] = [0, 0, 0]); e[0] = lerp(e[0], -0.42, w); const wv = p['wr' + side] || (p['wr' + side] = [0, 0, 0]); wv[0] = lerp(wv[0], 0.45, w); };
    const bs = o.ballA > 0 ? 'L' : 'R', ms = bs === 'L' ? 'R' : 'L';
    if (o.offD === 'deny') { ad('knR', 0.18); ad('knL', 0.18); ad('hpR', -0.14); ad('hpL', -0.14); ad('spine', 0.12); p.y = (p.y || 0) - 0.05; ad('chest', 0, clamp(o.manA, -0.8, 0.8) * 0.25, 0);
      arm(bs, o.ballA * 0.75, 0.9); const v = p['sh' + ms] || (p['sh' + ms] = [0, 0, 0]); p['sh' + ms] = [lerp(v[0], -0.55, 0.8), 0, (ms === 'L' ? 1 : -1) * 0.5]; p['el' + ms] = [-0.9, 0, 0]; }      /* lead hand in the lane, the other feeling for his man */
    else { ad('hips', 0, clamp((o.ballA + o.manA) / 2, -0.9, 0.9) * 0.35, 0); ad('knR', 0.08); ad('knL', 0.08); arm(bs, o.ballA, 0.85); arm(ms, o.manA, 0.85); p.y = (p.y || 0) + 0.02; }      /* opened up: one finger on the ball, one on his man */
    p.rate = Math.max(p.rate || 16, 14); }
  // the closeout: last few steps chopped short, hips down so a drive does not blow by, high hand to the shooting hand, low hand for the drive
  if (o.close) { const w = o.close, c = Math.sin(o.closePh || 0), ad = (k, x, y, z) => { const v = p[k] || (p[k] = [0, 0, 0]); v[0] += (x || 0) * w; v[1] += (y || 0) * w; v[2] += (z || 0) * w; };
    ad('knR', 0.3 + 0.12 * Math.max(0, c)); ad('knL', 0.3 + 0.12 * Math.max(0, -c)); ad('hpR', -0.22); ad('hpL', -0.22); ad('spine', -0.06); p.y = (p.y || 0) - 0.08 * w;
    const hi = o.shootR ? 'L' : 'R', lo = hi === 'L' ? 'R' : 'L', sh = hi === 'L' ? 1 : -1, to = (k2, v3) => { const v = p[k2] || (p[k2] = [0, 0, 0]); for (let i = 0; i < 3; i++) v[i] = lerp(v[i], v3[i], w); };
    to('sh' + hi, [-2.65, 0, sh * 0.12]); to('el' + hi, [-0.2, 0, 0]); to('wr' + hi, [0.3, 0, 0]); to('sh' + lo, [-0.55, 0, -sh * 0.65]); to('el' + lo, [-0.35, 0, 0]); to('wr' + lo, [0.6, 0, 0]); p.rate = Math.max(p.rate || 16, 26); }
  // chin it: came down with it in traffic. Ball under the chin, elbows out wide, hips back
  if (o.chin && anim === 'hold') { p.shR = [-1.05, 0, -0.62]; p.elR = [-2.15, 0, 0]; p.wrR = [0.55, 0, 0]; p.shL = [-1.05, 0, 0.62]; p.elL = [-2.15, 0, 0]; p.wrL = [0.55, 0, 0];
    const n = p.neck || (p.neck = [0, 0, 0]); n[0] -= 0.12; const sp = p.spine || (p.spine = [0, 0, 0]); sp[0] += 0.08; p.rate = Math.max(p.rate || 16, 22); }
  // open off the ball: sit down a little, hands up at the chest showing the passer where he wants it
  if (o.target && anim === 'idle') { const w = o.target, to = (k2, v3) => { const v = p[k2] || (p[k2] = [0, 0, 0]); for (let i = 0; i < 3; i++) v[i] = lerp(v[i], v3[i], w); }, ad = (k, x) => { const v = p[k] || (p[k] = [0, 0, 0]); v[0] += x * w; };
    ad('knR', 0.3); ad('knL', 0.3); ad('hpR', -0.22); ad('hpL', -0.22); ad('spine', 0.14); p.y = (p.y || 0) - 0.06 * w;
    to('shR', [-1.25, 0, 0.18]); to('elR', [-1.0, 0, 0]); to('wrR', [0.75, 0, 0]); to('shL', [-1.25, 0, -0.18]); to('elL', [-1.0, 0, 0]); to('wrL', [0.75, 0, 0]); }
  // that was you: a point back at the man who found him
  if (o.point !== undefined && o.pointW > 0) { const a = Math.atan2(Math.sin(o.point), Math.cos(o.point)), sd = a > 0 ? 'L' : 'R', sg = sd === 'L' ? 1 : -1, k = clamp(Math.abs(a) / 1.57, 0, 1), w = clamp(o.pointW, 0, 1);
    const tg = [-1.75 * (1 - k) - 0.55, 0, sg * 1.25 * k], v = p['sh' + sd] || (p['sh' + sd] = [0, 0, 0]); for (let i = 0; i < 3; i++) v[i] = lerp(v[i], tg[i], w); const e = p['el' + sd] || (p['el' + sd] = [0, 0, 0]); e[0] = lerp(e[0], -0.05, w); const n = p.neck || (p.neck = [0, 0, 0]); n[1] += clamp(a, -1, 1) * 0.4 * w; }
  // dribbling body language: the burst out of a slow dribble, the shoulder into the defender, sitting low when he is close, tall when probing
  if (anim === 'dribble' && (o.yank || o.callW)) { const off = o.hand === 'L' ? 'R' : 'L', sg = off === 'R' ? -1 : 1;
    if (o.yank) { const w = o.yank, s = o.yankS || 1, ad = (k, x, y, z) => { const v = p[k] || (p[k] = [0, 0, 0]); v[0] += x * w; v[1] += y * w; v[2] += z * w; }; ad('chest', 0.05, -0.45 * s, 0); ad('spine', 0.1, -0.2 * s, -0.08 * s); ad('neck', 0, 0.35 * s, 0); ad('knR', 0.15, 0, 0); ad('knL', 0.15, 0, 0);
      const v = p['sh' + off] || (p['sh' + off] = [0, 0, 0]), e = p['el' + off] || (p['el' + off] = [0, 0, 0]); v[0] = lerp(v[0], -1.15, w); v[2] = lerp(v[2], sg * 0.45, w); e[0] = lerp(e[0], -1.6, w); }      /* turn the shoulder into him, the free forearm up as a bar */
    if (o.callW) { const w = clamp(o.callW, 0, 1), a = Math.atan2(Math.sin(o.callPt), Math.cos(o.callPt)), k = clamp(Math.abs(a) / 1.57, 0, 1), sd = (a > 0) === (off === 'L') ? 1 : 0.4;      /* the free hand points (across the body if it has to) */
      const tg = [-1.6 * (1 - k) - 0.5, 0, sg * 1.1 * k * sd], v = p['sh' + off] || (p['sh' + off] = [0, 0, 0]); for (let i = 0; i < 3; i++) v[i] = lerp(v[i], tg[i], w); const e = p['el' + off] || (p['el' + off] = [0, 0, 0]); e[0] = lerp(e[0], -0.12, w); const n = p.neck || (p.neck = [0, 0, 0]); n[1] += clamp(a, -1, 1) * 0.35 * w; }
    p.rate = Math.max(p.rate || 16, 22); }
  if (anim === 'dribble' && (o.burst || o.dip || o.atk || o.probe)) { const ad = (k, x, y, z) => { const v = p[k] || (p[k] = [0, 0, 0]); v[0] += x || 0; v[1] += y || 0; v[2] += z || 0; };
    if (o.burst) { const w = o.burst; ad('spine', 0.28 * w); ad('chest', 0.1 * w); ad('neck', -0.3 * w); ad('knR', 0.22 * w); ad('knL', 0.22 * w); ad('hpR', -0.16 * w); ad('hpL', -0.16 * w); p.y = (p.y || 0) - 0.06 * w; }
    if (o.dip) { const w = o.dip, s = o.dipS || 1, off = o.hand === 'L' ? 'R' : 'L', sg = off === 'R' ? -1 : 1; ad('spine', 0.14 * w, 0, -0.16 * s * w); ad('chest', 0.06 * w, 0.18 * s * w, -0.1 * s * w); ad('neck', -0.1 * w, -0.15 * s * w, 0.12 * s * w); p.y = (p.y || 0) - 0.03 * w;
      const v = p['sh' + off] || (p['sh' + off] = [0, 0, 0]), e = p['el' + off] || (p['el' + off] = [0, 0, 0]); v[0] = lerp(v[0], -1.05, w); v[2] = lerp(v[2], sg * 0.35, w); e[0] = lerp(e[0], -1.55, w); }      /* the off arm comes up as a bar */
    if (o.atk) { const w = o.atk; ad('knR', 0.2 * w); ad('knL', 0.2 * w); ad('hpR', -0.15 * w); ad('hpL', -0.15 * w); ad('spine', 0.1 * w); p.y = (p.y || 0) - 0.05 * w; }
    if (o.probe) { const w = o.probe; ad('knR', -0.18 * w); ad('knL', -0.18 * w); ad('hpR', 0.12 * w); ad('hpL', 0.12 * w); ad('spine', -0.12 * w); ad('neck', 0.12 * w); p.y = (p.y || 0) + 0.04 * w; }
    p.rate = Math.max(p.rate || 16, 22); }
  // layered on top of every pose: eyes on the ball, lean into the turn
  if (o.look) { const n = p.neck || (p.neck = [0, 0, 0]); n[1] += clamp(o.look, -1.1, 1.1) * 0.7; const c = p.chest || (p.chest = [0, 0, 0]); c[1] += clamp(o.look, -1.1, 1.1) * 0.2; }
  if (o.bank) { const h = p.hips || (p.hips = [0, 0, 0]); h[2] += clamp(o.bank, -0.35, 0.35); }
  // lean into acceleration and braking; hips turn toward where the body is going while the shoulders stay square
  if (o.leanF) { const sp = p.spine || (p.spine = [0, 0, 0]); sp[0] += o.leanF; }
  if (o.hipYaw) { const h = p.hips || (p.hips = [0, 0, 0]); h[1] += o.hipYaw; const c = p.chest || (p.chest = [0, 0, 0]); c[1] -= o.hipYaw * 0.8; }
  if (o.bump) { const c = p.chest || (p.chest = [0, 0, 0]); c[0] += o.bump[0]; c[2] += o.bump[1]; }
  if (o.plant) {      // plant and go: hips drop (the legs bend to keep the feet down), the trunk leans back against the way he was going, arms out for balance
    const e = o.plant.e, ad = (k, x, y, z) => { const v = p[k] || (p[k] = [0, 0, 0]); v[0] += x; v[1] += y || 0; v[2] += z || 0; };
    p.y = (p.y || 0) - 0.1 * e; ad('spine', -0.32 * o.plant.fb * e, 0, 0.25 * o.plant.lat * e); ad('chest', -0.12 * o.plant.fb * e, 0, 0.1 * o.plant.lat * e); ad('neck', 0.2 * o.plant.fb * e);
    ad('shR', -0.25 * e, 0, -0.35 * e); ad('shL', -0.25 * e, 0, 0.35 * e); p.rate = Math.max(p.rate || 16, 26); }
  // a contested or moving shot fades back / drifts; a pass on its way in gets the hands up whatever the feet are doing
  if (o.fade) { const c = p.chest || (p.chest = [0, 0, 0]); c[0] -= o.fade * 0.35; const sp = p.spine || (p.spine = [0, 0, 0]); sp[0] -= o.fade * 0.15; }
  if (o.drift) { const h = p.hips || (p.hips = [0, 0, 0]); h[2] += clamp(o.drift, -0.3, 0.3); }
  if (o.catchArms) {      // blend from whatever the arms were doing into a soft target: elbows bent, hands at chest height, a little apart
    const e = o.catchArms === true ? 1 : o.catchArms, e2 = e * e * (3 - 2 * e), bl = (k, t) => { const v = p[k] || [0, 0, 0]; p[k] = [lerp(v[0], t[0], e2), lerp(v[1], t[1], e2), lerp(v[2], t[2], e2)]; };
    bl('shR', [-1.05, 0, 0.28]); bl('shL', [-1.05, 0, -0.28]); bl('elR', [-1.25, 0, 0]); bl('elL', [-1.25, 0, 0]); bl('wrR', [0.35, 0, 0]); bl('wrL', [0.35, 0, 0]); p.rate = Math.max(p.rate || 16, 18); }
  return p;
}
export const SKEL = {
  joints: ['hips', 'spine', 'chest', 'neck', 'head', 'shR', 'elR', 'wrR', 'shL', 'elL', 'wrL', 'hpR', 'knR', 'anR', 'hpL', 'knL', 'anL'],
  lower: ['hips', 'hpR', 'knR', 'anR', 'hpL', 'knL', 'anL'],
  upper: ['spine', 'chest', 'neck', 'head', 'shR', 'elR', 'wrR', 'shL', 'elL', 'wrL'],
};
// a left-hander: swap the sides and mirror the rotations about the body's midline (y and z flip sign)
function mirrorPose(P) {
  const o = { y: P.y, rate: P.rate };
  for (const k in P) { if (k === 'y' || k === 'rate') continue; const v = P[k]; if (!Array.isArray(v)) { o[k] = v; continue; }
    const m = k.endsWith('R') ? k.slice(0, -1) + 'L' : k.endsWith('L') ? k.slice(0, -1) + 'R' : k; o[m] = [v[0], -v[1], -v[2]]; }
  return o;
}

// ---------------- 2/3. evaluation and blending ----------------
const _aq = new THREE.Quaternion(), _aq2 = new THREE.Quaternion(), _ae = new THREE.Euler(), _acc = {};
// list: [[pose, weight], ...]. Each joint's rotations are turned into quaternions, sign-aligned and averaged.
export function blendPoses(list) {
  let wsum = 0; for (const [, w] of list) wsum += Math.max(0, w); if (wsum <= 0) return list[0][0];
  if (list.length === 1 || list.filter(l => l[1] > 0).length === 1) return list.find(l => l[1] > 0)[0];
  const out = { y: 0, rate: 0 }, keys = new Set();
  for (const [P, w] of list) { if (w <= 0) continue; for (const k in P) keys.add(k); out.y += (P.y || 0) * w / wsum; out.rate = Math.max(out.rate, P.rate || 16); }
  for (const k of keys) {
    if (k === 'y' || k === 'rate') continue; let x = 0, y = 0, z = 0, ww = 0, first = null;
    for (const [P, w] of list) { if (w <= 0) continue; const v = P[k] || POSE.zero; _aq.setFromEuler(_ae.set(v[0], v[1], v[2]));
      if (!first) first = _aq2.copy(_aq); else if (first.dot(_aq) < 0) { _aq.x = -_aq.x; _aq.y = -_aq.y; _aq.z = -_aq.z; _aq.w = -_aq.w; }
      x += _aq.x * w; y += _aq.y * w; z += _aq.z * w; ww += _aq.w * w; }
    _aq.set(x, y, z, ww).normalize(); _ae.setFromQuaternion(_aq); out[k] = [_ae.x, _ae.y, _ae.z];
  }
  return out;
}
// two poses, quaternion slerp per joint (the two-way case of blendPoses, kept for transitions and tracks)
function slerpPose(A, B, t) { return t <= 0 ? A : t >= 1 ? B : blendPoses([[A, 1 - t], [B, t]]); }
// a keyframe track: [[u, pose], ...] sorted by u. Smoothstep between neighbouring keys.
function evalTrack(K, u) {
  if (u <= K[0][0]) return K[0][1]; const L = K[K.length - 1]; if (u >= L[0]) return L[1];
  let i = 0; while (K[i + 1][0] < u) i++; const a = K[i], b = K[i + 1], t = (u - a[0]) / (b[0] - a[0]);
  return slerpPose(a[1], b[1], t * t * (3 - 2 * t));
}
// pose builder: the same vocabulary as poseOf (legs, arms), so the styles read like the poses they extend
function mkPose(f) {
  const p = { y: 0, rate: 20 }, S_ = (k, x, y, z) => { p[k] = [x || 0, y || 0, z || 0]; };
  const legs = (hr, kr, hl, kl, spread) => { S_('hpR', hr, 0, -(spread || 0)); S_('knR', kr); S_('hpL', hl, 0, spread || 0); S_('knL', kl); S_('anR', -(hr + kr) * 0.55); S_('anL', -(hl + kl) * 0.55); };
  f(S_, legs, p); return p;
}

// ---------------- 4. styles ----------------
// Shot phases (u = t / release time). Every style hits the same beats, so any blend of them still releases at u = 1.
const SHOT_PH = { gather: 0, dip: 0.4, extend: 0.62, jump: 0.75, set: 0.9, release: 1.0, follow: 1.12, land: 1.42, recover: 1.6 };
const _shotKeys = {};
function shotTrack(style) {
  if (_shotKeys[style]) return _shotKeys[style];
  const H = SHOT_PH; let K;
  if (style === 'trad') {          // the game's original jumper, kept as the foundation (its three poses are the dip, set and follow keys)
    const dip = mkPose((S_, legs, p) => { p.y = -0.13; legs(-0.45, 0.7, -0.45, 0.7, 0.06); S_('spine', 0.12); S_('chest', 0.08); S_('neck', -0.12); S_('shR', -1.0, 0, 0.1); S_('shL', -0.95, 0, -0.3); S_('elR', -2.2); S_('elL', -2.0); S_('wrR', 0.7); S_('wrL', 0.2); });
    const set = mkPose((S_, legs) => { legs(-0.05, 0.12, 0, 0.12, 0.04); S_('anR', 0.7); S_('anL', 0.7); S_('spine', -0.03); S_('chest', -0.06); S_('neck', -0.05); S_('shR', -2.55, 0, 0.05); S_('shL', -2.35, 0, -0.32); S_('elR', -1.55); S_('elL', -1.25); S_('wrR', 0.95); S_('wrL', 0.3); });
    const follow = mkPose((S_, legs) => { legs(0.05, 0.05, 0, 0, 0.03); S_('anR', 0.9); S_('anL', 0.9); S_('spine', -0.05); S_('chest', -0.04); S_('neck', -0.1); S_('shR', -2.95, 0, 0); S_('elR', -0.08); S_('wrR', -1.25); S_('shL', -2.1, 0, -0.4); S_('elL', -0.95); S_('wrL', -0.1); });
    K = [[H.gather, slerpPose(dip, set, 0.0)], [H.dip, dip], [H.extend, slerpPose(dip, set, 0.55)], [H.set, set], [H.release, slerpPose(set, follow, 0.45)], [H.follow, follow], [H.land, slerpPose(follow, dip, 0.2)], [H.recover, slerpPose(follow, dip, 0.65)]];
  } else if (style === 'high') {     // high release: the ball goes up over the head, long arm, big ankle extension
    const dip = mkPose((S_, legs, p) => { p.y = -0.11; legs(-0.4, 0.62, -0.4, 0.62, 0.05); S_('spine', 0.08); S_('chest', 0.04); S_('neck', -0.1); S_('shR', -1.35, 0, 0.08); S_('shL', -1.25, 0, -0.28); S_('elR', -2.1); S_('elL', -1.9); S_('wrR', 0.75); S_('wrL', 0.25); });
    const set = mkPose((S_, legs) => { legs(0, 0.06, 0.02, 0.08, 0.04); S_('anR', 0.95); S_('anL', 0.95); S_('spine', -0.08); S_('chest', -0.1); S_('neck', 0.02); S_('shR', -2.95, 0, 0.02); S_('shL', -2.75, 0, -0.28); S_('elR', -1.05); S_('elL', -0.9); S_('wrR', 1.1); S_('wrL', 0.35); });
    const follow = mkPose((S_, legs) => { legs(0.04, 0.04, 0.02, 0.02, 0.03); S_('anR', 1.0); S_('anL', 1.0); S_('spine', -0.08); S_('chest', -0.06); S_('neck', -0.02); S_('shR', -3.1, 0, 0); S_('elR', 0); S_('wrR', -1.35); S_('shL', -2.5, 0, -0.35); S_('elL', -0.6); S_('wrL', -0.15); });
    K = [[H.gather, slerpPose(dip, set, 0.05)], [H.dip, dip], [H.extend, slerpPose(dip, set, 0.6)], [H.set, set], [H.release, slerpPose(set, follow, 0.4)], [H.follow, follow], [H.land, slerpPose(follow, dip, 0.15)], [H.recover, slerpPose(follow, dip, 0.6)]];
  } else {                           // quick release: compact, the ball never goes behind the forehead, shallow dip
    const dip = mkPose((S_, legs, p) => { p.y = -0.08; legs(-0.32, 0.5, -0.32, 0.5, 0.07); S_('spine', 0.14); S_('chest', 0.1); S_('neck', -0.14); S_('shR', -1.25, 0, 0.12); S_('shL', -1.2, 0, -0.28); S_('elR', -2.1); S_('elL', -1.9); S_('wrR', 0.8); S_('wrL', 0.25); });
    const set = mkPose((S_, legs) => { legs(-0.06, 0.16, -0.04, 0.16, 0.05); S_('anR', 0.6); S_('anL', 0.6); S_('spine', 0.02); S_('chest', -0.02); S_('neck', -0.1); S_('shR', -2.2, 0, 0.1); S_('shL', -2.05, 0, -0.34); S_('elR', -1.75); S_('elL', -1.45); S_('wrR', 0.9); S_('wrL', 0.3); });
    const follow = mkPose((S_, legs) => { legs(0.04, 0.08, 0, 0.06, 0.04); S_('anR', 0.75); S_('anL', 0.75); S_('spine', 0); S_('chest', -0.02); S_('neck', -0.1); S_('shR', -2.7, 0, 0.04); S_('elR', -0.25); S_('wrR', -1.15); S_('shL', -1.8, 0, -0.4); S_('elL', -1.1); S_('wrL', -0.1); });
    K = [[H.gather, slerpPose(dip, set, 0.15)], [H.dip - 0.08, dip], [H.extend - 0.05, slerpPose(dip, set, 0.65)], [H.set - 0.05, set], [H.release, slerpPose(set, follow, 0.5)], [H.follow - 0.02, follow], [H.land - 0.1, slerpPose(follow, dip, 0.3)], [H.recover - 0.1, slerpPose(follow, dip, 0.7)]];
  }
  return (_shotKeys[style] = K);
}
const SHOT_STYLES = [['trad', 'Traditional'], ['high', 'High release'], ['quick', 'Quick release']];
// ---- shot bases: a jumper can also be put together from a lower base (feet, knees, hips) and an upper base (the release).
// '' means "use the blend above" for that half. Every base keeps the same beats, so the release still lands at u = 1.
const LOWER_BASES = [['', 'From the blend'], ['trad', 'Square'], ['high', 'Tall'], ['quick', 'Compact'], ['hop', 'Hop'], ['wide', 'Wide base'], ['stag', 'Staggered'], ['sway', 'Sway'], ['set', 'Set shot']];
const UPPER_BASES = [['', 'From the blend'], ['trad', 'Textbook'], ['high', 'High release'], ['quick', 'Quick release'], ['push', 'Two-hand push'], ['over', 'Over the head'], ['sling', 'Slingshot'], ['flick', 'One-hand flick'], ['ear', 'Cocked by the ear']];
const _TR = {
  dip: (S_, legs, p) => { p.y = -0.13; legs(-0.45, 0.7, -0.45, 0.7, 0.06); S_('spine', 0.12); S_('chest', 0.08); S_('neck', -0.12); S_('shR', -1.0, 0, 0.1); S_('shL', -0.95, 0, -0.3); S_('elR', -2.2); S_('elL', -2.0); S_('wrR', 0.7); S_('wrL', 0.2); },
  set: (S_, legs) => { legs(-0.05, 0.12, 0, 0.12, 0.04); S_('anR', 0.7); S_('anL', 0.7); S_('spine', -0.03); S_('chest', -0.06); S_('neck', -0.05); S_('shR', -2.55, 0, 0.05); S_('shL', -2.35, 0, -0.32); S_('elR', -1.55); S_('elL', -1.25); S_('wrR', 0.95); S_('wrL', 0.3); },
  follow: (S_, legs) => { legs(0.05, 0.05, 0, 0, 0.03); S_('anR', 0.9); S_('anL', 0.9); S_('spine', -0.05); S_('chest', -0.04); S_('neck', -0.1); S_('shR', -2.95, 0, 0); S_('elR', -0.08); S_('wrR', -1.25); S_('shL', -2.1, 0, -0.4); S_('elL', -0.95); S_('wrL', -0.1); },
};
const _BASE = {
  // lower
  hop: { dip: (S_, legs, p) => { p.y = -0.2; legs(-0.62, 0.98, -0.62, 0.98, 0.03); }, set: (S_, legs) => { legs(-0.14, 0.34, -0.14, 0.34, 0.02); S_('anR', 0.95); S_('anL', 0.95); }, follow: (S_, legs) => { legs(0.02, 0.1, 0.02, 0.1, 0.02); S_('anR', 1.0); S_('anL', 1.0); } },
  wide: { dip: (S_, legs, p) => { p.y = -0.15; legs(-0.5, 0.78, -0.5, 0.78, 0.2); }, set: (S_, legs) => { legs(-0.04, 0.12, -0.04, 0.12, 0.16); S_('anR', 0.7); S_('anL', 0.7); }, follow: (S_, legs) => { legs(0.03, 0.05, 0.03, 0.05, 0.14); S_('anR', 0.85); S_('anL', 0.85); } },
  stag: { dip: (S_, legs, p) => { p.y = -0.13; legs(-0.66, 0.78, -0.26, 0.66, 0.07); }, set: (S_, legs) => { legs(-0.2, 0.18, 0.08, 0.1, 0.05); S_('anR', 0.6); S_('anL', 0.8); }, follow: (S_, legs) => { legs(-0.1, 0.06, 0.08, 0.04, 0.04); S_('anR', 0.8); S_('anL', 0.9); } },
  sway: { dip: (S_, legs, p) => { p.y = -0.14; legs(-0.48, 0.72, -0.48, 0.72, 0.06); }, set: (S_, legs) => { legs(-0.3, 0.1, -0.3, 0.1, 0.05); S_('anR', 0.5); S_('anL', 0.5); S_('hips', -0.12); }, follow: (S_, legs) => { legs(-0.44, 0.06, -0.44, 0.06, 0.05); S_('anR', 0.4); S_('anL', 0.4); S_('hips', -0.17); } },
  set: { dip: (S_, legs, p) => { p.y = -0.07; legs(-0.25, 0.4, -0.25, 0.4, 0.08); }, set: (S_, legs) => { legs(-0.03, 0.06, -0.03, 0.06, 0.08); S_('anR', 0.3); S_('anL', 0.3); }, follow: (S_, legs) => { legs(0, 0.02, 0, 0.02, 0.08); S_('anR', 0.45); S_('anL', 0.45); } },
  // upper
  push: { dip: (S_) => { S_('shR', -0.9, 0, 0.15); S_('shL', -0.9, 0, -0.15); S_('elR', -2.15); S_('elL', -2.15); S_('wrR', 0.5); S_('wrL', 0.5); }, set: (S_) => { S_('spine', 0.02); S_('chest', 0); S_('shR', -1.7, 0, 0.16); S_('shL', -1.7, 0, -0.16); S_('elR', -1.95); S_('elL', -1.95); S_('wrR', 0.7); S_('wrL', 0.7); }, follow: (S_) => { S_('shR', -2.6, 0, 0.1); S_('shL', -2.6, 0, -0.1); S_('elR', -0.15); S_('elL', -0.15); S_('wrR', -1.0); S_('wrL', -1.0); } },
  over: { dip: () => { }, set: (S_) => { S_('spine', -0.1); S_('chest', -0.16); S_('neck', 0.05); S_('shR', -3.0, 0, 0.02); S_('elR', -2.0); S_('wrR', 1.1); S_('shL', -2.9, 0, -0.25); S_('elL', -1.8); S_('wrL', 0.4); }, follow: (S_) => { S_('spine', -0.08); S_('chest', -0.08); S_('shR', -3.08, 0, 0); S_('elR', -0.04); S_('wrR', -1.35); S_('shL', -2.4, 0, -0.35); S_('elL', -0.8); } },
  sling: { dip: (S_) => { S_('chest', 0.08, 0.32, 0); S_('shR', -0.35, 0, -0.25); S_('elR', -1.6); S_('wrR', 0.4); S_('shL', -0.75, 0, -0.6); S_('elL', -1.5); }, set: (S_) => { S_('chest', -0.04, 0.16, 0); S_('shR', -1.9, 0, -0.1); S_('elR', -1.7); S_('wrR', 0.9); S_('shL', -1.7, 0, -0.42); S_('elL', -1.4); }, follow: (S_) => { S_('chest', -0.04, -0.06, 0); S_('shR', -2.9, 0, 0); S_('elR', -0.1); S_('wrR', -1.25); S_('shL', -1.6, 0, -0.4); S_('elL', -1.0); } },
  flick: { dip: (S_) => { S_('shR', -1.25, 0, 0.12); S_('elR', -2.1); S_('shL', -1.1, 0, -0.28); S_('elL', -1.9); }, set: (S_) => { S_('shR', -2.45, 0, 0.06); S_('elR', -1.6); S_('wrR', 1.0); S_('shL', -1.2, 0, -0.3); S_('elL', -1.5); S_('wrL', 0.1); }, follow: (S_) => { S_('shR', -3.0, 0, 0); S_('elR', -0.05); S_('wrR', -1.4); S_('shL', -0.5, 0, -0.3); S_('elL', -0.6); S_('wrL', 0); } },
  ear: { dip: () => { }, set: (S_) => { S_('neck', -0.05, 0.12, 0); S_('shR', -2.3, 0, -0.25); S_('elR', -2.25); S_('wrR', 1.1); S_('shL', -2.2, 0, -0.45); S_('elL', -1.5); }, follow: (S_) => { S_('shR', -2.9, 0, -0.05); S_('elR', -0.1); S_('wrR', -1.2); S_('shL', -2.0, 0, -0.4); S_('elL', -1.0); } },
};
const _baseKeys = {};
function baseTrack(id) {
  if (id === 'trad' || id === 'high' || id === 'quick') return shotTrack(id);
  if (_baseKeys[id]) return _baseKeys[id]; const B = _BASE[id]; if (!B) return shotTrack('trad'); const H = SHOT_PH;
  const mk = k => mkPose((S_, legs, p) => { _TR[k](S_, legs, p); B[k](S_, legs, p); }), dip = mk('dip'), set = mk('set'), follow = mk('follow');
  return (_baseKeys[id] = [[H.gather, slerpPose(dip, set, 0.0)], [H.dip, dip], [H.extend, slerpPose(dip, set, 0.55)], [H.set, set], [H.release, slerpPose(set, follow, 0.45)], [H.follow, follow], [H.land, slerpPose(follow, dip, 0.2)], [H.recover, slerpPose(follow, dip, 0.65)]]);
}
const RUN_STYLES = [['', 'Natural'], ['upright', 'Upright'], ['lean', 'Forward lean'], ['pump', 'Arm pumper'], ['glide', 'Glider'], ['heavy', 'Heavy'], ['bouncy', 'Bouncy'], ['low', 'Low and tight'], ['highstep', 'High stepper'], ['shifty', 'Shifty']];
function validBase(list, id) { return list.some(b => b[0] === id) ? id : ''; }

const IDLE_STYLES = [['relaxed', 'Relaxed'], ['athletic', 'Athletic'], ['wide', 'Wide']];
// idles: the original idle is "relaxed"; the others are built in the same terms
function idleBase(style, t) {
  const b = Math.sin(t * 2);
  if (style === 'relaxed') return mkPose((S_, legs, p) => { p.rate = 16; p.y = b * 0.006; S_('shR', 0.05, 0, -0.1); S_('shL', 0.05, 0, 0.1); S_('elR', -0.25); S_('elL', -0.25); S_('wrR', -0.1); S_('wrL', -0.1); S_('spine', 0.03); S_('chest', 0.02 + b * 0.02); S_('neck', -0.03); S_('hips', 0, 0, 0.03); S_('hpR', 0, 0, -0.06); S_('hpL', 0, 0, 0.1); });
  if (style === 'athletic') return mkPose((S_, legs, p) => { p.rate = 16; p.y = -0.07; legs(-0.32, 0.5, -0.3, 0.48, 0.1); S_('spine', 0.16); S_('chest', 0.06); S_('neck', -0.16); S_('shR', -0.3, 0, -0.18); S_('shL', -0.3, 0, 0.18); S_('elR', -0.75); S_('elL', -0.75); S_('wrR', 0.05); S_('wrL', 0.05); });
  return mkPose((S_, legs, p) => { p.rate = 16; p.y = -0.04; legs(-0.12, 0.25, -0.12, 0.25, 0.2); S_('anR', 0.05, 0, 0.12); S_('anL', 0.05, 0, -0.12); S_('hips', -0.02); S_('spine', 0.02); S_('chest', -0.04); S_('neck', -0.02); S_('shR', 0.02, 0, -0.22); S_('shL', 0.02, 0, 0.22); S_('elR', -0.35); S_('elL', -0.35); S_('wrR', -0.12); S_('wrL', -0.12); });
}

// ---------------- 5. profiles ----------------
// A profile is how a player physically expresses an action. It is cosmetic: it never changes a gameplay number.
// Built-in players get one from their name and build (so the same AI player always moves the same way); your own
// builds keep theirs in the save (S.anim, per build), editable in the Dev Room's ANIM LAB.
const PROF_KEYS = [
  ['knee', 'Knee bend', 0.6, 1.4], ['elbow', 'Elbow flare', -1, 1], ['lean', 'Torso lean', -1, 1], ['stance', 'Stance width', 0.6, 1.5],
  ['follow', 'Follow-through hold', 0.5, 1.6], ['shoulder', 'Shoulder turn', -1, 1], ['cadence', 'Idle tempo', 0.6, 1.5], ['intensity', 'Movement intensity', 0.6, 1.4],
  ['recovery', 'Recovery speed', 0.6, 1.5], ['restless', 'Idle restlessness', 0, 1], ['dribLow', 'Dribble crouch', -1, 1], ['defLow', 'Defensive crouch', -1, 1], ['arms', 'Run arm carry', -1, 1], ['swag', 'Walk swagger', 0, 1],
];
const PROF_DEF = { run: '', lower: '', upper: '', shot: { trad: 1, high: 0, quick: 0 }, idle: { relaxed: 1, athletic: 0, wide: 0 }, hand: 'R', knee: 1, elbow: 0, lean: 0, stance: 1, follow: 1, shoulder: 0, cadence: 1, intensity: 1, recovery: 1, restless: 0.4, dribLow: 0, defLow: 0, arms: 0, swag: 0.3 };
function hashStr(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function seededRnd(seed) { let a = seed || 1; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function normW(o) { let s = 0; for (const k in o) s += Math.max(0, o[k]); if (s <= 0) return o; const r = {}; for (const k in o) r[k] = Math.max(0, o[k]) / s; return r; }
function profileFromBuild(spec) {
  const b = (spec && spec.build) || {}, r = seededRnd(hashStr(((spec && spec.name) || 'X') + '|' + (b.style || '') + '|' + ((b.body && b.body.h) || 0))), j = (a, s) => a + (r() * 2 - 1) * s;
  const P = JSON.parse(JSON.stringify(PROF_DEF)), st = b.style;
  // the build's style leans the defaults: shooters are balanced or high, slashers quick, bigs high and wide
  const shot = { sniper: [0.6, 0.3, 0.1], slasher: [0.3, 0.1, 0.6], general: [0.5, 0.15, 0.35], lockdown: [0.55, 0.15, 0.3], glass: [0.35, 0.55, 0.1], showman: [0.3, 0.3, 0.4] }[st] || [0.6, 0.2, 0.2];
  const idle = { sniper: [0.6, 0.3, 0.1], slasher: [0.3, 0.55, 0.15], general: [0.5, 0.4, 0.1], lockdown: [0.15, 0.6, 0.25], glass: [0.3, 0.2, 0.5], showman: [0.6, 0.15, 0.25] }[st] || [0.6, 0.3, 0.1];
  P.shot = normW({ trad: j(shot[0], 0.25), high: j(shot[1], 0.2), quick: j(shot[2], 0.2) }); P.idle = normW({ relaxed: j(idle[0], 0.25), athletic: j(idle[1], 0.2), wide: j(idle[2], 0.15) });
  P.hand = r() < 0.12 ? 'L' : 'R';
  for (const [k, , lo, hi] of PROF_KEYS) { const d = PROF_DEF[k], span = (hi - lo) * 0.18; P[k] = clamp(j(d, span), lo, hi); }
  if (st === 'glass') { P.stance = clamp(P.stance + 0.15, 0.6, 1.5); P.knee = clamp(P.knee - 0.1, 0.6, 1.4); }
  if (st === 'lockdown') P.defLow = clamp(P.defLow + 0.4, -1, 1); if (st === 'showman') { P.swag = clamp(P.swag + 0.35, 0, 1); P.restless = clamp(P.restless + 0.2, 0, 1); }
  // about half of everybody shoots off a named base instead of the pure blend (drawn last, so nothing above changes for existing players)
  if (!(spec && spec.mine)) { if (r() < 0.5) P.lower = LOWER_BASES[1 + Math.floor(r() * (LOWER_BASES.length - 1))][0]; if (r() < 0.5) P.upper = UPPER_BASES[1 + Math.floor(r() * (UPPER_BASES.length - 1))][0];
  if (st === 'glass' && P.upper === 'sling') P.upper = 'over';
    if (r() < 0.7) P.run = RUN_STYLES[1 + Math.floor(r() * (RUN_STYLES.length - 1))][0]; if (st === 'glass' && r() < 0.5) P.run = 'heavy'; }      /* your own player keeps the blend until you pick a base */
  return P;
}
// anything that arrives from outside (save, another player online) is clamped here
function cleanProfile(a) {
  if (!a || typeof a !== 'object') return null; const P = JSON.parse(JSON.stringify(PROF_DEF));
  for (const g of ['shot', 'idle']) if (a[g] && typeof a[g] === 'object') for (const k in P[g]) { const v = +a[g][k]; if (isFinite(v)) P[g][k] = clamp(v, 0, 1); }
  P.shot = normW(P.shot); P.idle = normW(P.idle); P.hand = a.hand === 'L' ? 'L' : 'R'; P.run = validBase(RUN_STYLES, a.run || ''); P.lower = validBase(LOWER_BASES, a.lower || ''); P.upper = validBase(UPPER_BASES, a.upper || '');
  for (const [k, , lo, hi] of PROF_KEYS) { const v = +a[k]; if (isFinite(v)) P[k] = clamp(v, lo, hi); }
  return P;
}
export function animProfile(spec) { return (spec && spec.anim && cleanProfile(spec.anim)) || profileFromBuild(spec); }

// the jump shot of a profile at phase u (u = 1 is the release); n = shot number, a tiny controlled variation per shot
function shotPose(prof, u, n) {
  prof = prof || PROF_DEF; const w = prof.shot, jit = n ? seededRnd(n * 7919 + 13) : null, vj = s => jit ? (jit() * 2 - 1) * s : 0;
  // follow-through hold: past the release the clock slows (or speeds) so the arm stays up longer, landing on the same beat
  let uu = u; if (u > SHOT_PH.release) { const f = prof.follow || 1; uu = SHOT_PH.release + (u - SHOT_PH.release) / f; }
  const list = []; for (const [k] of SHOT_STYLES) if (w[k] > 0.001) list.push([evalTrack(shotTrack(k), uu), Math.max(0, w[k] + vj(0.04))]);
  const P = blendPoses(list), out = {}; for (const k in P) out[k] = Array.isArray(P[k]) ? P[k].slice() : P[k];
  if (prof.lower) { const L = evalTrack(baseTrack(prof.lower), uu); for (const k of SKEL.lower) if (L[k]) out[k] = L[k].slice(); out.y = L.y; }
  if (prof.upper) { const U = evalTrack(baseTrack(prof.upper), uu); for (const k of SKEL.upper) if (U[k]) out[k] = U[k].slice(); }
  // posture on top of the blend: deeper or shallower knees (the dip), elbow in or out, torso lean, stance width
  const dipK = clamp(1 - Math.abs(uu - SHOT_PH.dip) / 0.35, 0, 1), kn = (prof.knee || 1) - 1 + vj(0.04);
  for (const s of ['R', 'L']) { if (out['kn' + s]) out['kn' + s][0] *= 1 + kn * dipK; if (out['hp' + s]) { out['hp' + s][0] *= 1 + kn * dipK; out['hp' + s][2] *= prof.stance || 1; } if (out['an' + s]) out['an' + s][0] *= 1 + kn * dipK * 0.6; }
  if (out.y) out.y *= 1 + kn * dipK;
  const el = (prof.elbow || 0) + vj(0.08); if (out.shR) out.shR[2] += -el * 0.22 * clamp(uu / SHOT_PH.set, 0, 1); if (out.elR) out.elR[1] = (out.elR[1] || 0) + el * 0.25;
  if (out.spine) out.spine[0] += (prof.lean || 0) * 0.08; if (out.chest) out.chest[1] = (out.chest[1] || 0) + (prof.shoulder || 0) * 0.18;
  return prof.hand === 'L' ? mirrorPose(out) : out;
}

// ---------------- 7. layers ----------------
// idle = the three base stances blended, then additive life: breathing, weight shift, shoulders settling, the hands
// finding somewhere to be, fatigue (o.tired 0..1) and readiness (o.alert 0..1 pulls toward the athletic stance)
function idlePose(prof, t, o) {
  prof = prof || PROF_DEF; o = o || {}; const w = Object.assign({}, prof.idle), al = clamp(o.alert || 0, 0, 1);
  if (al > 0) { w.athletic = (w.athletic || 0) + al * 0.8; } const tc = t * (prof.cadence || 1), ph = (o.ph || 0);
  const list = []; for (const [k] of IDLE_STYLES) if (w[k] > 0.001) list.push([idleBase(k, tc + ph), w[k]]);
  const P = blendPoses(list), out = {}; for (const k in P) out[k] = Array.isArray(P[k]) ? P[k].slice() : P[k];
  const add = (k, x, y, z) => { const v = out[k] || (out[k] = [0, 0, 0]); v[0] += x || 0; v[1] += y || 0; v[2] += z || 0; };
  const br = Math.sin(tc * 1.7 + ph), rs = prof.restless || 0, sh = Math.sin(tc * 0.45 + ph * 1.3), sh2 = Math.sin(tc * 0.23 + ph);
  add('chest', -0.018 * br, 0, 0); add('shR', 0, 0, -0.015 * br); add('shL', 0, 0, 0.015 * br); out.y = (out.y || 0) + 0.004 * br;        // breathing
  add('hips', 0, 0.03 * sh2 * rs, 0.05 * sh * (0.4 + rs)); add('hpR', 0, 0, -0.04 * sh * (0.4 + rs)); add('hpL', 0, 0, -0.04 * sh * (0.4 + rs)); add('spine', 0, 0, -0.025 * sh * (0.4 + rs));   // weight shift
  const hand = Math.max(0, Math.sin(tc * 0.31 + ph * 2.1)) * rs; add('elR', -0.35 * hand); add('wrR', 0.15 * hand); add('shR', -0.12 * hand);       // the hand comes up to the waistband, goes back down
  const tr = clamp(o.tired || 0, 0, 1); if (tr) { add('spine', 0.18 * tr); add('chest', 0.06 * tr); add('neck', -0.1 * tr); add('shR', 0, 0, 0.05 * tr); add('shL', 0, 0, -0.05 * tr); out.y -= 0.03 * tr; }
  add('spine', (prof.lean || 0) * 0.05); out.rate = 16;
  return prof.hand === 'L' ? mirrorPose(out) : out;
}
// profile posture on the moving poses (dribble crouch, defensive crouch, how high the arms carry in a run)
function profilePosture(P, an, prof) {
  if (!prof) return P; const add = (k, x, y, z) => { const v = P[k] || (P[k] = [0, 0, 0]); v[0] += x || 0; v[1] += y || 0; v[2] += z || 0; };
  if (an === 'dribble' && prof.dribLow) { const d = prof.dribLow; add('spine', 0.08 * d); add('knR', 0.12 * d); add('knL', 0.12 * d); add('hpR', -0.07 * d); add('hpL', -0.07 * d); P.y = (P.y || 0) - 0.03 * d; }
  if (an === 'slide' && prof.defLow) { const d = prof.defLow; add('knR', 0.14 * d); add('knL', 0.14 * d); add('hpR', -0.1 * d, 0, -0.04 * d); add('hpL', -0.1 * d, 0, 0.04 * d); add('spine', 0.06 * d); P.y = (P.y || 0) - 0.035 * d; }
  if (an === 'run' && prof.arms) { const d = prof.arms; add('elR', -0.2 * d); add('elL', -0.2 * d); add('shR', 0, 0, -0.04 * d); add('shL', 0, 0, 0.04 * d); }
  if ((an === 'run' || an === 'dribble' || an === 'slide') && prof.intensity !== 1) { const k = (prof.intensity || 1) - 1; add('spine', 0.06 * k); add('neck', -0.04 * k); }
  return P;
}
// corrective: a landing soaks up the drop through the knees and hips (deeper the harder the fall, quicker with good recovery)
function landLayer(P, R, p, dt, prof) {
  const air = p.y > 0.04; if (R.wasAir && !air) R.landK = clamp((R.peakY || 0) * 1.6, 0.25, 1); if (air) R.peakY = Math.max(R.peakY || 0, p.y); else R.peakY = 0; R.wasAir = air;
  if (!R.landK) return P; const k = R.landK; R.landK = Math.max(0, k - dt * 4.2 * ((prof && prof.recovery) || 1));
  const add = (j, x) => { const v = P[j] || (P[j] = [0, 0, 0]); v[0] += x; }; const e = Math.sin(Math.min(1, (1 - k) * 1.6) * Math.PI) * k + k * 0.35;
  add('knR', 0.45 * e); add('knL', 0.45 * e); add('hpR', -0.3 * e); add('hpL', -0.3 * e); add('anR', -0.12 * e); add('anL', -0.12 * e); add('spine', 0.1 * e); P.y = (P.y || 0) - 0.07 * e;
  P.rate = Math.max(P.rate || 16, 26); return P;
}

// ---------------- 6. transitions ----------------
// How quickly to blend out of the pose you are in (the rig always blends from its current evaluated pose, never a
// reset). Rates are per second of an exponential ease: 30 ≈ 0.1 s, 18 ≈ 0.17 s, 10 ≈ 0.3 s. Fast reactions are fast.
const TRANS = {
  '*>shoot': 30, '*>fake': 30, '*>pass': 32, '*>steal': 34, '*>jump': 30, '*>swat': 32, '*>stagger': 36, '*>move': 32, '*>catch': 26,
  'idle>run': 12, 'idle>dribble': 14, 'idle>slide': 18, 'run>idle': 10, 'dribble>idle': 12, 'slide>run': 16, 'run>slide': 18, 'run>dribble': 22, 'dribble>run': 18,
  'shoot>idle': 12, 'shoot>run': 14, 'shoot>slide': 16, 'jump>slide': 16, 'jump>idle': 12, 'hold>shoot': 30, 'hold>pass': 32, 'dribble>shoot': 30, 'dribble>pass': 32, 'dribble>hold': 22, 'sulk>idle': 6, 'celeb>idle': 8,
};
function transRate(from, to) { return TRANS[from + '>' + to] || TRANS['*>' + to] || 14; }
export function poseOf(anim, t, o) { return poseOfRaw(anim, t, o); }

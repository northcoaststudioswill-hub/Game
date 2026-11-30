/*
  New Horizon animation layers. Greybox (via NH_PEOPLE.bend) is the movement base; everything here is laid on top of
  the pose it produces, after bend() runs, so updating Greybox never breaks these.
  Joint conventions (same as people.js): leg/arm rotation.x < 0 swings forward/up, knee x > 0 bends, elbow x < 0 bends,
  spine x > 0 leans forward, head x > 0 looks down, pelvis is the root of the whole skeleton.
  NH_ANIM.loco       lean into turns, lean with acceleration, settle on stopping; flicks coats and hair with the motion
  NH_ANIM.upright    stand upright against a listing deck (works from the world up vector, so any tilt)
  NH_ANIM.crouch / crawl / squeeze / tread / stairs / handhold / load / torch
  NH_ANIM.play + clips   one-shot moves: pickup, shoulder, cover, duck, grab, point, flinch, sip, laugh, nod
  NH_ANIM.hold       sustained effort: wheel, shove, lift, pull
  NH_ANIM.panic      four kinds of panic so a crowd never moves as one
  NH_ANIM.talk / eyes    talking mouths and nods, eye darts
*/
(function (root) {
  var T = root.THREE, A = {};
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function sm(k) { k = cl(k, 0, 1); return k * k * (3 - 2 * k); }
  function seed(m) { if (m._seed == null) m._seed = Math.random(); return m._seed; }
  function N(m) { return m.N || {}; }

  // ---------- locomotion
  A.loco = function (m, dt, speed, yaw) {
    dt = Math.max(1e-3, Math.min(0.05, dt || 1 / 60)); var s = m._lo;
    if (!s) s = m._lo = { yaw: yaw, sp: speed, roll: 0, pitch: 0, settle: 0 };
    var dy = Math.atan2(Math.sin(yaw - s.yaw), Math.cos(yaw - s.yaw)); s.yaw = yaw;
    var yr = cl(dy / dt, -8, 8), acc = cl((speed - s.sp) / dt, -12, 12); s.sp = speed;
    var tr = cl(yr * Math.min(speed, 4) * 0.035, -0.2, 0.2), tp = cl(acc * 0.022, -0.16, 0.18);
    s.roll += (tr - s.roll) * Math.min(1, dt * 6); s.pitch += (tp - s.pitch) * Math.min(1, dt * 5);
    if (acc < -6 && speed < 0.6) s.settle = 0.5; s.settle = Math.max(0, s.settle - dt);
    if (m.pelvis) {
      m.pelvis.rotation.z += s.roll * 0.6; if (m.spine) { m.spine.rotation.z += s.roll * 0.5; m.spine.rotation.x += s.pitch; }
      // stopping short: one settling step, knees give and the chest rocks forward then back
      if (s.settle > 0) { var k = Math.sin((s.settle / 0.5) * Math.PI); m.kneeL.rotation.x += 0.12 * k; m.kneeR.rotation.x += 0.18 * k; if (m.spine) m.spine.rotation.x += 0.08 * k; }
    }
    if (m.cloths) m.cloths.forEach(function (c) { var w = c.kind === 'hair' ? 1.5 : c.kind === 'blanket' ? 0.6 : 1; c.vx -= acc * 0.0045 * w; c.vz += yr * Math.min(speed, 3) * 0.006 * w + (yr * 0.004 * (c.kind === 'hair' ? 1 : 0)); });
  };

  // ---------- stand upright on a tilted deck: lean the upper body toward world-up, widen the stance
  var Q = T ? new T.Quaternion() : null, U = T ? new T.Vector3() : null;
  A.upright = function (m, k) {
    if (!m.fig || !m.spine || !Q) return; m.fig.getWorldQuaternion(Q); U.set(0, 1, 0).applyQuaternion(Q.invert());
    var pitch = Math.atan2(U.z, U.y), roll = -Math.atan2(U.x, U.y); k = k == null ? 0.75 : k;
    m.spine.rotation.x += pitch * k * 0.6; m.spine.rotation.z += roll * k * 0.6; if (m.pelvis) { m.pelvis.rotation.x += pitch * k * 0.35; m.pelvis.rotation.z += roll * k * 0.35; }
    var w = Math.min(0.14, (Math.abs(pitch) + Math.abs(roll)) * 0.45); m.legL.rotation.z -= w; m.legR.rotation.z += w; m.kneeL.rotation.x += w * 0.8; m.kneeR.rotation.x += w * 0.8;
    // the down-slope arm comes out for balance
    if (Math.abs(roll) > 0.08) { if (roll > 0) m.armR.rotation.z += Math.min(0.5, roll * 1.4); else m.armL.rotation.z += Math.max(-0.5, roll * 1.4); }
  };

  // ---------- crouch, crawl, squeeze
  A.crouch = function (m, k, phase, moving) {
    if (k <= 0.001) return; var hip = -1.05 * k, kn = 1.85 * k, sw = moving ? Math.sin(phase || 0) * 0.35 * k : 0;
    m.legL.rotation.x = m.legL.rotation.x * (1 - k) + hip + sw; m.legR.rotation.x = m.legR.rotation.x * (1 - k) + hip - sw;
    m.kneeL.rotation.x = m.kneeL.rotation.x * (1 - k) + kn + Math.max(0, sw) * 0.4; m.kneeR.rotation.x = m.kneeR.rotation.x * (1 - k) + kn + Math.max(0, -sw) * 0.4;
    m.ankleL.rotation.x = -(m.legL.rotation.x + m.kneeL.rotation.x) * 0.85; m.ankleR.rotation.x = -(m.legR.rotation.x + m.kneeR.rotation.x) * 0.85;
    if (m.spine) m.spine.rotation.x += 0.75 * k; if (m.N && m.N.spine1) m.N.spine1.rotation.x += 0.2 * k; m.head.rotation.x -= 0.12 * k;
    if (m.rest && m.pelvis) m.pelvis.position.y = m.rest.pelvis.y * (1 - 0.36 * k);
    m.armL.rotation.x -= 0.25 * k; m.armR.rotation.x -= 0.25 * k; m.elbowL.rotation.x -= 0.5 * k; m.elbowR.rotation.x -= 0.5 * k;
  };
  A.crawl = function (m, k, phase) {
    if (k <= 0.001 || !m.rest) return; var th = 1.3 * k, a = Math.sin(phase || 0), b = Math.cos(phase || 0), ry = m.rest.pelvis.y;
    m.pelvis.rotation.x = th; m.pelvis.position.y = ry * (1 - 0.48 * k); m.pelvis.position.z = m.rest.pelvis.z - ry * 0.1 * k;
    if (m.spine) m.spine.rotation.set(0.05 * k, a * 0.08 * k, 0); if (m.chest) m.chest.rotation.set(-0.05 * k, -a * 0.06, 0);
    m.legL.rotation.set(-th + a * 0.32, 0, -0.06); m.legR.rotation.set(-th - a * 0.32, 0, 0.06);
    m.kneeL.rotation.x = 1.5 * k - a * 0.2; m.kneeR.rotation.x = 1.5 * k + a * 0.2; m.ankleL.rotation.x = m.ankleR.rotation.x = 0.5 * k;
    m.armL.rotation.set(-th - a * 0.3 + Math.max(0, b) * 0.1, 0, -0.1); m.armR.rotation.set(-th + a * 0.3 + Math.max(0, -b) * 0.1, 0, 0.1);
    m.elbowL.rotation.x = -0.15 - Math.max(0, b) * 0.35; m.elbowR.rotation.x = -0.15 - Math.max(0, -b) * 0.35;
    if (m.wristL) { m.wristL.rotation.x = -0.9 * k; m.wristR.rotation.x = -0.9 * k; }
    m.head.rotation.x = -0.95 * k; m.head.rotation.y = 0;
  };
  A.squeeze = function (m, k, phase, side) {
    if (k <= 0.001 || !m.pelvis) return; side = side || 1; var s = Math.sin(phase || 0);
    m.pelvis.rotation.y += side * 1.35 * k; m.head.rotation.y -= side * 1.1 * k;
    m.legL.rotation.x *= 1 - k; m.legR.rotation.x *= 1 - k; m.legL.rotation.z = -0.05 - Math.max(0, s) * 0.32 * k; m.legR.rotation.z = 0.05 + Math.max(0, -s) * 0.32 * k;
    m.kneeL.rotation.x = 0.12 + Math.max(0, s) * 0.35 * k; m.kneeR.rotation.x = 0.12 + Math.max(0, -s) * 0.35 * k;
    m.ankleL.rotation.x = -(m.legL.rotation.x + m.kneeL.rotation.x); m.ankleR.rotation.x = -(m.legR.rotation.x + m.kneeR.rotation.x);
    // lead hand feels along the wall, the other keeps close to the chest; belly sucked in
    var lead = side > 0 ? 'R' : 'L', tr = side > 0 ? 'L' : 'R', sg = side > 0 ? 1 : -1;
    m['arm' + lead].rotation.set(-0.35, 0, sg * (1.15 + s * 0.1) * k); m['elbow' + lead].rotation.x = -0.35;
    m['arm' + tr].rotation.set(-0.7 * k, 0, -sg * 0.35 * k); m['elbow' + tr].rotation.x = -1.9 * k;
    if (m.spine) m.spine.rotation.x -= 0.08 * k;
  };

  // ---------- water: treading in place, head up while swimming
  A.tread = function (m, t, k) {
    k = k == null ? 1 : k; var n = N(m), s = Math.sin(t * 3.6), c = Math.cos(t * 4.2);
    if (m.pelvis) m.pelvis.rotation.set(0.1, 0, 0); if (m.spine) m.spine.rotation.set(0.05, 0, 0); if (m.chest) m.chest.rotation.set(0, 0, 0);
    ['spine1', 'spine3', 'neck'].forEach(function (j) { if (n[j]) n[j].rotation.set(0, 0, 0); });
    if (m.rest && m.pelvis) m.pelvis.position.copy(m.rest.pelvis);
    m.armL.rotation.set(-0.35 + c * 0.1, s * 0.4, -1.1 + s * 0.3); m.armR.rotation.set(-0.35 + c * 0.1, -s * 0.4, 1.1 - s * 0.3);
    m.elbowL.rotation.x = -0.45 - Math.max(0, c) * 0.3; m.elbowR.rotation.x = -0.45 - Math.max(0, -c) * 0.3;
    m.legL.rotation.set(-0.55 + Math.sin(t * 4.4) * 0.35, 0, -0.3); m.legR.rotation.set(-0.55 - Math.sin(t * 4.4) * 0.35, 0, 0.3);
    m.kneeL.rotation.x = 1.25 + Math.cos(t * 4.4) * 0.4; m.kneeR.rotation.x = 1.25 - Math.cos(t * 4.4) * 0.4;
    m.ankleL.rotation.x = m.ankleR.rotation.x = 0.4; m.head.rotation.set(-0.25 + Math.sin(t * 1.3) * 0.05, Math.sin(t * 0.7) * 0.4, 0);
  };
  A.swimHead = function (m) { var n = N(m); if (n.neck) n.neck.rotation.x -= 0.35; m.head.rotation.x -= 0.3; };

  // ---------- stairs: knee lift, foot planted on each tread, a hand on the rail, eyes on the steps
  A.stairs = function (m, ph, up, rail) {
    var l = Math.max(0, Math.sin(ph)), r = Math.max(0, -Math.sin(ph));
    if (up) { m.legL.rotation.x -= l * 0.7; m.legR.rotation.x -= r * 0.7; m.kneeL.rotation.x += l * 1.0 + 0.1; m.kneeR.rotation.x += r * 1.0 + 0.1; if (m.spine) m.spine.rotation.x += 0.18; }
    else { m.kneeL.rotation.x += r * 0.6 + 0.15; m.kneeR.rotation.x += l * 0.6 + 0.15; m.legL.rotation.x -= l * 0.35; m.legR.rotation.x -= r * 0.35; if (m.spine) m.spine.rotation.x -= 0.05; }
    m.ankleL.rotation.x = -(m.legL.rotation.x + m.kneeL.rotation.x) * 0.9; m.ankleR.rotation.x = -(m.legR.rotation.x + m.kneeR.rotation.x) * 0.9;
    m.head.rotation.x += up ? 0.25 : 0.4;
    if (rail) { var sl = Math.sin(ph * 0.5) * 0.06; m.armR.rotation.set(-0.55 + sl, 0, 0.55); m.elbowR.rotation.x = -0.6; m.curlR = 0.85; } else m.curlR = null;
  };

  // ---------- holding hands: the arm reaches the other person and goes taut as they drift apart
  A.handhold = function (m, lx, lz, d) {
    var len = Math.max(0.001, Math.hypot(lx, lz)), ten = cl((d - 0.45) / 0.6, 0, 1), h = 0.3 + 0.75 * ten, R = lx > 0;
    var arm = R ? m.armR : m.armL, el = R ? m.elbowR : m.elbowL;
    arm.rotation.x = -h * cl(lz / len, -0.4, 1) - 0.1; arm.rotation.z = (R ? 1 : -1) * h * Math.abs(lx) / len; el.rotation.x = -0.55 * (1 - ten) - 0.05;
    if (R) m.curlR = 0.8; else m.curlL = 0.8;
    if (m.spine) { m.spine.rotation.x += 0.1 * ten; m.spine.rotation.z += (R ? -1 : 1) * 0.08 * ten; }
    m.head.rotation.y += cl(Math.atan2(lx, lz), -1, 1) * 0.25 * (lz < 0 ? 1 : 0.4);
  };
  // ---------- weight: someone on the shoulder, or arms full
  A.load = function (m, k, phase, hug) {
    if (m.spine) m.spine.rotation.x += 0.16 * k; m.kneeL.rotation.x += 0.12 * k + Math.max(0, Math.sin(phase)) * 0.1 * k; m.kneeR.rotation.x += 0.12 * k + Math.max(0, -Math.sin(phase)) * 0.1 * k;
    if (m.pelvis) m.pelvis.rotation.z += Math.sin(phase) * 0.05 * k;
    if (hug) { m.armL.rotation.set(-1.05, 0, 0.32); m.armR.rotation.set(-1.05, 0, -0.32); m.elbowL.rotation.x = m.elbowR.rotation.x = -1.25; m.curlL = m.curlR = 0.6; }
  };
  // ---------- flashlight held forward in the left hand, swinging a little with the walk
  A.torch = function (m, on, phase, speed) {
    if (!on) return; var b = Math.sin(phase) * 0.06 * Math.min(1, speed / 2);
    m.armL.rotation.set(-1.15 + b, 0.15, -0.12); m.elbowL.rotation.x = -0.5; m.curlL = 0.9;
  };

  // ---------- one-shot clips
  var DUR = { pickup: 0.85, shoulder: 0.7, cover: 1.6, duck: 1.1, grab: 1.6, point: 2.0, flinch: 0.55, sip: 2.2, laugh: 1.8, nod: 0.9 };
  A.play = function (m, kind, opt) { m.clip = { kind: kind, t: 0, dur: (opt && opt.dur) || DUR[kind] || 1, side: (opt && opt.side) || (seed(m) < 0.5 ? -1 : 1) }; };
  A.playing = function (m) { return !!m.clip; };
  A.clips = function (m, dt, t) {
    var c = m.clip; if (!c) return false; c.t += dt; if (c.t >= c.dur) { m.clip = null; m.shout = 0; return false; }
    var u = c.t / c.dur, k = sm(Math.min(u / 0.2, (1 - u) / 0.28, 1)), S = m.spine, sd = c.side;
    function blend(o, x, y, z) { o.rotation.x += (x - o.rotation.x) * k; o.rotation.y += (y - o.rotation.y) * k; o.rotation.z += (z - o.rotation.z) * k; }
    switch (c.kind) {
      case 'pickup': A.crouch(m, 0.85 * k, 0, false); blend(m.armR, -0.75, 0, 0.1); m.elbowR.rotation.x = -0.25 * k; m.curlR = u > 0.5 ? 0.9 : 0.2; if (S) S.rotation.x += 0.35 * k; m.head.rotation.x += 0.55 * k; break;
      case 'shoulder': if (m.pelvis) m.pelvis.rotation.y += 0.85 * k; if (S) S.rotation.x += 0.4 * k; blend(m.armL, -0.6, 0, 0.3); blend(m.armR, -0.9, 0, -0.4); m.elbowL.rotation.x = m.elbowR.rotation.x = -1.6 * k; m.legR.rotation.x += 0.5 * k; m.kneeL.rotation.x += 0.5 * k; break;
      case 'cover': A.crouch(m, 0.5 * k, 0, false); blend(m.armL, -2.6, 0, 0.55); blend(m.armR, -2.6, 0, -0.55); m.elbowL.rotation.x = m.elbowR.rotation.x = -2.1 * k; m.head.rotation.x += 0.5 * k; m.curlL = m.curlR = 0.5; break;
      case 'duck': A.crouch(m, 0.85 * k, 0, false); if (S) S.rotation.x += 0.3 * k; blend(m.armL, -1.2, 0, 0.3); blend(m.armR, -1.2, 0, -0.3); m.elbowL.rotation.x = m.elbowR.rotation.x = -1.8 * k; m.head.rotation.x += 0.4 * k; break;
      case 'grab': var arm = sd > 0 ? m.armR : m.armL; blend(arm, -0.5, 0, sd * 1.45); (sd > 0 ? m.elbowR : m.elbowL).rotation.x = -0.25 * k; if (S) S.rotation.z -= sd * 0.25 * k; if (m.pelvis) m.pelvis.rotation.z += sd * 0.08 * k; m.kneeL.rotation.x += 0.3 * k; m.kneeR.rotation.x += 0.3 * k; if (sd > 0) m.curlR = 0.9; else m.curlL = 0.9; break;
      case 'point': blend(m.armR, -1.55 + Math.sin(c.t * 7) * 0.08, 0, 0.25); m.elbowR.rotation.x = -0.08 * k; m.curlR = 0.65; blend(m.armL, -0.4, 0, -0.3); m.head.rotation.x -= 0.12 * k; if (S) S.rotation.x += 0.12 * k; m.shout = k; break;
      case 'flinch': if (S) S.rotation.x += 0.22 * k; if (m.N && m.N.neck) m.N.neck.rotation.x += 0.35 * k; m.head.rotation.x += 0.4 * k; blend(m.armL, -0.9, 0, 0.35); blend(m.armR, -0.9, 0, -0.35); m.elbowL.rotation.x = m.elbowR.rotation.x = -1.6 * k; m.kneeL.rotation.x += 0.25 * k; m.kneeR.rotation.x += 0.25 * k; break;
      case 'sip': var up = sm(Math.min(1, Math.max(0, (u - 0.15) / 0.3))) * sm(Math.min(1, (1 - u) / 0.3)); blend(m.armR, -0.3 - 1.0 * up, 0, -0.1 - 0.3 * up); m.elbowR.rotation.x = -0.9 - 1.5 * up; m.head.rotation.x -= 0.22 * Math.max(0, up - 0.6) / 0.4; break;
      case 'laugh': m.head.rotation.x -= (0.22 + Math.abs(Math.sin(c.t * 13)) * 0.07) * k; if (S) S.rotation.x -= 0.06 * k; if (m.chest) m.chest.rotation.x += Math.sin(c.t * 13) * 0.03 * k; m.laughK = k; break;
      case 'nod': m.head.rotation.x += Math.sin(c.t * 9) * 0.14 * k; break;
    }
    return true;
  };

  // ---------- sustained effort, k ramps in, p is progress 0..1
  A.hold = function (m, kind, k, t, p) {
    if (k <= 0.001) return; var S = m.spine, tr = Math.sin(t * 37) * 0.02 * k, s2 = Math.sin(t * 2.4);
    function set(o, x, y, z) { o.rotation.x += (x - o.rotation.x) * k; o.rotation.y += (y - o.rotation.y) * k; o.rotation.z += (z - o.rotation.z) * k; }
    if (kind === 'wheel') {
      // both hands on the wheel, turning hand over hand, the whole body heaving into each pull
      set(m.armL, -1.3 + s2 * 0.28, 0, 0.3 + Math.cos(t * 2.4) * 0.22); set(m.armR, -1.3 - s2 * 0.28, 0, -0.3 + Math.cos(t * 2.4) * 0.22);
      m.elbowL.rotation.x = -0.95 - Math.max(0, s2) * 0.4; m.elbowR.rotation.x = -0.95 - Math.max(0, -s2) * 0.4; m.curlL = m.curlR = 0.95;
      if (S) { S.rotation.x += (0.18 + Math.abs(s2) * 0.1) * k; S.rotation.y += s2 * 0.18 * k; }
      set(m.legL, -0.35, 0, -0.08); set(m.legR, 0.3, 0, 0.08); m.kneeL.rotation.x += 0.4 * k; m.kneeR.rotation.x += 0.2 * k;
    } else if (kind === 'shove') {
      var push = Math.max(0, Math.sin(t * 5.5));
      if (m.pelvis) m.pelvis.rotation.y += 0.7 * k; if (S) S.rotation.x += (0.4 + push * 0.12) * k;
      set(m.armL, -1.2, 0, 0.5); set(m.armR, -0.6, 0, -0.5); m.elbowL.rotation.x = -1.7 * k; m.elbowR.rotation.x = -1.9 * k;
      set(m.legL, -0.45, 0, -0.1); set(m.legR, 0.55 + push * 0.15, 0, 0.1); m.kneeL.rotation.x += 0.55 * k; m.kneeR.rotation.x += 0.15 * k;
    } else if (kind === 'lift') {
      // squat under the beam, grip it, then drive up with the legs as it comes free
      p = p || 0; A.crouch(m, (0.8 - 0.5 * p) * k, 0, false);
      set(m.armL, -0.7 - 0.9 * p + tr, 0, 0.18); set(m.armR, -0.7 - 0.9 * p - tr, 0, -0.18); m.elbowL.rotation.x = m.elbowR.rotation.x = -0.25 - 0.6 * p; m.curlL = m.curlR = 1;
      m.head.rotation.x -= 0.35 * k; if (m.pelvis) m.pelvis.rotation.z += tr;
    } else if (kind === 'pull') {
      if (S) S.rotation.x -= 0.45 * k; if (m.N && m.N.spine1) m.N.spine1.rotation.x -= 0.2 * k; m.head.rotation.x += 0.3 * k; set(m.armL, -1.1 + tr, 0, 0.12); set(m.armR, -1.1 - tr, 0, -0.12); m.elbowL.rotation.x = m.elbowR.rotation.x = -0.15; m.curlL = m.curlR = 1;
      set(m.legL, -0.4, 0, -0.06); set(m.legR, 0.35, 0, 0.06); m.kneeL.rotation.x += 0.45 * k; m.kneeR.rotation.x += 0.3 * k;
    }
  };

  // ---------- panic, four ways, chosen once per person
  A.panic = function (m, t, phase, speed) {
    var v = Math.floor(seed(m) * 4), s = Math.sin(t * 9 + phase), c = Math.cos(t * 7 + phase);
    if (v === 0) { m.armL.rotation.set(-2.3 + s * 0.5, 0, -0.3); m.armR.rotation.set(-2.0 + c * 0.5, 0, 0.3); }
    else if (v === 1) { m.armL.rotation.set(-2.6, 0, -0.9); m.armR.rotation.set(-2.6, 0, 0.9); m.elbowL.rotation.x = m.elbowR.rotation.x = -2.2; m.head.rotation.x += 0.15; m.curlL = m.curlR = 0.4; }
    else if (v === 2) { m.armR.rotation.set(-1.5 + s * 0.12, 0, 0.2); m.elbowR.rotation.x = -0.1; m.armL.rotation.set(-0.5 + c * 0.4, 0, -0.35); m.shout = 0.8; }
    else { m.armL.rotation.set(-0.9, 0, 0.45); m.armR.rotation.set(-0.9, 0, -0.45); m.elbowL.rotation.x = m.elbowR.rotation.x = -1.9; m.curlL = m.curlR = 0.8; }
    // standing still: frantic looking around
    if (speed < 0.3) { m.head.rotation.y += Math.sin(t * 2.3 + phase) * 0.9 * (Math.sin(t * 0.9 + phase) > 0 ? 1 : 0.3); if (m.chest) m.chest.rotation.y += Math.sin(t * 2.3 + phase) * 0.2; }
  };

  // ---------- faces: talking mouth with syllables and pauses, nods, shouting; eyes dart
  A.talk = function (m, t, on) {
    var f = m.face; if (!f) return; m.talkK = cl((m.talkK || 0) + (on ? 0.12 : -0.08), 0, 1); var k = Math.max(m.talkK, m.shout || 0, m.laughK || 0);
    if (k <= 0.01) { m.laughK = 0; return; }
    var ph = t + seed(m) * 20, syl = Math.abs(Math.sin(ph * 11.5)) * Math.abs(Math.sin(ph * 4.3 + 1)), pause = Math.sin(ph * 1.3) > 0.75 ? 0.15 : 1;
    var open = m.shout ? 0.75 + syl * 0.25 : (m.laughK ? 0.55 + Math.abs(Math.sin(ph * 13)) * 0.3 : 0.1 + syl * 0.6 * pause);
    f.m.scale.y += (open - f.m.scale.y) * k; f.m.scale.x = 0.9 + open * 0.25;
    if (m.talkK > 0.3) { m.head.rotation.x += Math.sin(ph * 3.1) * 0.035 * m.talkK + (Math.sin(ph * 0.8) > 0.6 ? Math.sin(ph * 9) * 0.04 : 0); m.head.rotation.z += Math.sin(ph * 1.7) * 0.03 * m.talkK; f.bL.position.y += syl * 0.003 * pause; f.bR.position.y += syl * 0.003 * pause; }
    m.laughK = 0;
  };
  A.eyes = function (m, dt, wide) {
    var f = m.face; if (!f || !f.pL) return; var s = m._sac || (m._sac = { t: 0.5, x: 0, y: 0, ox: 0, oy: 0 });
    s.t -= dt; if (s.t <= 0) { var jump = Math.random() < 0.25 ? 0.28 : 0.1; s.x = (Math.random() - 0.5) * jump * (wide ? 2 : 1); s.y = (Math.random() - 0.5) * jump * 0.6; s.t = (wide ? 0.25 : 0.6) + Math.random() * (wide ? 0.6 : 2.4); if (jump > 0.2 && m.blink > 0.3 && Math.random() < 0.4) m.blink = 0.12; }
    var by = m._eyeY || 0; f.pL.rotation.y = f.pR.rotation.y = by + s.x; f.pL.rotation.x = f.pR.rotation.x = s.y;
  };

  // frame bracket: begin() clears per-frame requests, end() applies finger grips the layers asked for
  A.begin = function (m) { m.curlL = m.curlR = null; m.shout = 0; if (m.head) { m.head.rotation.x = 0; m.head.rotation.z = 0; m.head.rotation.y = m._lookY || 0; } };
  A.end = function (m) { var n = m.N; if (!n || !root.NH_RIG) return; if (m.curlL != null) root.NH_RIG.curl(n, 'L', m.curlL); if (m.curlR != null) root.NH_RIG.curl(n, 'R', m.curlR); };

  root.NH_ANIM = A;
})(typeof window !== 'undefined' ? window : this);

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

  /* =====================================================================================================
     BODY ACTIONS: procedural animation authored on the joint rig, for the things there is no motion capture for.
       swim (tread, head-up crawl, breaststroke under water, one-arm tow)   wade (ankle, knee, waist, chest)
       carry (child on the hip, a person over the shoulder, a prop in both hands)   push / drag   pickup   throw
       ladder   treads (feet on the steps of a stair)   stairwalk   vault   brace   skid
       haul (up onto a table, a counter, a bunk)   perch (crouched, sitting or lying on it)   cold   winded
     Feet and hands are placed with two-bone IK, so a planted foot stays where it was put and a hand stays on a rung.
     NH_ANIM.body(m, req, dt, t)   blended: call every frame with req = { kind, ...params } or null. It eases in over
                                   the pose the rig already has, cross-fades between actions, and returns its weight
                                   (the page hands the body back to motion capture when that is 0).
     NH_ANIM.act(m, kind, o, dt, t) one action at full weight, no blending (cutscene rigs, other pages).
     NH_ANIM.treads(m, o)           legs only: feet on stair treads, on top of whatever pose the rig has.
     Any figure from NH_PEOPLE.make with a joint rig can use them: passengers swim with the same code as Ezra.
     ===================================================================================================== */
  var BODY = ['pelvis', 'spine1', 'spine2', 'spine3', 'spine4', 'neck', 'head'];
  ['clavicle', 'scapula', 'shoulder', 'elbow', 'forearm', 'wrist', 'hip', 'knee', 'ankle', 'foot'].forEach(function (n) { BODY.push(n + 'L', n + 'R'); });
  var SD = [['L', -1], ['R', 1]], TAU = Math.PI * 2;
  var bv1, bv2, bv3, bv4, bv5, bq1, bq2, bq3, bm1, bm2, bX, be1;
  if (T) { bv1 = new T.Vector3(); bv2 = new T.Vector3(); bv3 = new T.Vector3(); bv4 = new T.Vector3(); bv5 = new T.Vector3(); bq1 = new T.Quaternion(); bq2 = new T.Quaternion(); bq3 = new T.Quaternion(); bm1 = new T.Matrix4(); bm2 = new T.Matrix4(); bX = new T.Vector3(1, 0, 0); be1 = new T.Euler(); }
  function lerp(a, b, k) { return a + (b - a) * k; }
  function frac(x) { return x - Math.floor(x); }
  function ease(cur, to, k) { return cur + (to - cur) * Math.min(1, k); }
  function dims(m) {
    if (m._dim) return m._dim; var r = m.rest, d = {};
    d.hipY = r.pelvis.y + r.pelvisSideL.y + r.hipL.y; d.hipX = Math.abs(r.pelvisSideL.x + r.hipL.x); d.l1 = r.kneeL.length(); d.l2 = r.ankleL.length(); d.leg = d.l1 + d.l2; d.ankle = d.hipY - d.leg;
    d.shY = r.pelvis.y + r.spine1.y + r.spine2.y + r.spine3.y + r.spine4.y + r.clavicleL.y + r.scapulaL.y + r.shoulderL.y; d.shX = Math.abs(r.clavicleL.x + r.scapulaL.x + r.shoulderL.x);
    d.neckY = r.pelvis.y + r.spine1.y + r.spine2.y + r.spine3.y + r.spine4.y + r.neck.y; d.legV = r.ankleL.clone(); d.armV = r.forearmL.clone().add(r.wristL); d.arm = r.elbowL.length() + d.armV.length();
    return m._dim = d;
  }
  function reset(m) { var n = m.N; for (var i = 0; i < BODY.length; i++) n[BODY[i]].rotation.set(0, 0, 0); n.pelvis.position.copy(m.rest.pelvis); }
  function spineSet(n, x, y, z) { for (var i = 1; i <= 4; i++) n['spine' + i].rotation.set(x / 4, (y || 0) / 4, (z || 0) / 4); }
  // piecewise-smooth keyframes: keys = [[p, v0, v1, ...], ...] sorted by p; returns the values at p
  var KOUT = [];
  function kf(keys, p) {
    var i = 0; while (i < keys.length - 2 && p > keys[i + 1][0]) i++;
    var a = keys[i], b = keys[i + 1], u = sm((p - a[0]) / Math.max(1e-6, b[0] - a[0]));
    for (var j = 1; j < a.length; j++) KOUT[j - 1] = a[j] + (b[j] - a[j]) * u; return KOUT;
  }
  // ---- pose buffers: capture the rig, pose something, mix back by a weight
  function buf() { return { q: BODY.map(function () { return new T.Quaternion(); }), p: new T.Vector3() }; }
  function cap(m, b) { var n = m.N; for (var i = 0; i < BODY.length; i++) b.q[i].copy(n[BODY[i]].quaternion); b.p.copy(n.pelvis.position); }
  function mix(m, b, w) { if (w >= 0.999) return; var n = m.N; for (var i = 0; i < BODY.length; i++) { var j = n[BODY[i]]; bq1.copy(j.quaternion); j.quaternion.copy(b.q[i]).slerp(bq1, w); } bv1.copy(n.pelvis.position); n.pelvis.position.copy(b.p).lerp(bv1, w); }
  var LB = null, LBi = 0;
  function layer(m, w, fn) { if (w <= 0.001) return; if (w >= 0.999) { fn(); return; } LB = LB || [buf(), buf(), buf()]; var b = LB[LBi++ % 3]; cap(m, b); fn(); mix(m, b, w); LBi--; }
  // ---- two-bone IK. p is a point in the space of `space` (m.fig: the figure's own frame, facing +z; m.root: the
  // figure's spot on the deck, not turned; m.root.parent: the deck). pole is a direction in the figure's frame.
  function toPar(j, p, space, out) { j.parent.updateWorldMatrix(true, false); out.copy(p).applyMatrix4(space.matrixWorld); return j.parent.worldToLocal(out); }
  function ik2(m, r, mid, v2, p, space, pole, sgn) {
    var d = toPar(r, p, space, bv1).sub(r.position), v1 = mid.position, l1 = v1.length(), l2 = v2.length();
    var D = cl(d.length(), Math.abs(l1 - l2) + 1e-3, l1 + l2 - 1e-4), beta = Math.acos(cl((D * D - l1 * l1 - l2 * l2) / (2 * l1 * l2), -1, 1));
    mid.rotation.set(sgn * beta, 0, 0);
    var a = bv2.copy(v2).applyAxisAngle(bX, sgn * beta).add(v1).normalize();
    // pole into the parent's frame
    m.fig.getWorldQuaternion(bq1); r.parent.getWorldQuaternion(bq2); var pl = bv3.copy(pole).applyQuaternion(bq1).applyQuaternion(bq2.invert());
    if (d.lengthSq() < 1e-10) return; d.normalize();
    var xt = bv4; if (sgn > 0) xt.crossVectors(pl, d); else xt.crossVectors(d, pl); if (xt.lengthSq() < 1e-8) xt.set(1, 0, 0); xt.normalize();
    var yt = bv5.copy(d).negate(), zt = bv3.crossVectors(xt, yt); bm1.makeBasis(xt, yt, zt);
    var ys = bv1.copy(a).negate(), zs = bv4.crossVectors(bX, ys).normalize(), xs = bv5.crossVectors(ys, zs); bm2.makeBasis(xs, ys, zs).transpose();
    r.quaternion.setFromRotationMatrix(bm1.multiply(bm2));
  }
  var POLE_K = T ? new T.Vector3() : null, POLE_E = T ? new T.Vector3() : null, TGT = T ? new T.Vector3() : null;
  function legIK(m, S, s, x, y, z, space, pitch, yaw, px, py, pz) {
    var n = m.N, D = dims(m); POLE_K.set(px == null ? s * 0.12 : px, py || 0, pz == null ? 1 : pz); TGT.set(x, y, z);
    ik2(m, n['hip' + S], n['knee' + S], D.legV, TGT, space || m.fig, POLE_K, 1);
    // foot level with the figure's own floor, plus a pitch (toe down > 0) and a turn-out
    var kn = n['knee' + S]; kn.getWorldQuaternion(bq1); m.fig.getWorldQuaternion(bq2); be1.set(pitch || 0, yaw == null ? s * 0.12 : yaw, 0);
    n['ankle' + S].quaternion.copy(bq1.invert()).multiply(bq2).multiply(bq3.setFromEuler(be1)); n['foot' + S].rotation.set(Math.min(0, -(pitch || 0)) * 0.6, 0, 0);
  }
  function armIK(m, S, s, x, y, z, space, px, py, pz) {
    var n = m.N, D = dims(m); POLE_E.set(px == null ? s * 0.5 : px, py == null ? -0.4 : py, pz == null ? -1 : pz); TGT.set(x, y, z);
    n['clavicle' + S].rotation.set(0, 0, 0); n['scapula' + S].rotation.set(0, 0, 0); n['forearm' + S].rotation.set(0, 0, 0);
    ik2(m, n['shoulder' + S], n['elbow' + S], D.armV, TGT, space || m.fig, POLE_E, -1);
  }
  // pelvis height so both feet can be reached with the knees a little soft
  function pelvisFit(m, s, D, fx, fy, fz, drop, dt) {
    var n = m.N, px = n.pelvis.position.x - m.rest.pelvis.x, pz = n.pelvis.position.z - m.rest.pelvis.z, h = D.hipY - (drop || 0), L = D.leg * 0.995;
    for (var i = 0; i < 2; i++) { var hx = fx[i] - ((i ? 1 : -1) * D.hipX + px), hz = fz[i] - pz; h = Math.min(h, fy[i] + 0.035 * cl(Math.hypot(hx, hz) / 0.3, 0, 1) + Math.sqrt(Math.max(0.02, L * L - hx * hx - hz * hz))); } // a far foot is up on its toe or heel
    h = Math.max(D.hipY * 0.45, h); s.py = s.py == null ? h : ease(s.py, h, (dt || 0.016) * 18);
    n.pelvis.position.y = m.rest.pelvis.y + (s.py - D.hipY);
  }
  // ---- a walking cycle from IK: the planted foot travels back at exactly the ground speed, so it does not slide.
  // o: vx, vz (the figure's own velocity in its frame, world units/s), stride, lift, width, duty, drop, slope
  var GFX = [0, 0], GFY = [0, 0], GFZ = [0, 0], GFP = [0, 0];
  function gait(m, s, o, dt) {
    var D = dims(m), sc = m.fig.scale.y || 1, vx = (o.vx || 0) / sc, vz = (o.vz || 0) / sc, sp = Math.hypot(vx, vz);
    var stride = (o.stride || cl(0.55 + 0.3 * sp, 0.6, 1.15)) * (o.strideK || 1), duty = o.duty || 0.6, moving = sp > 0.12;
    if (s.gph == null) { s.gph = seed(m); s.mv = 0; s.dx = 0; s.dz = 1; }
    s.mv = ease(s.mv, moving ? 1 : 0, dt * (moving ? 9 : 5));
    if (sp > 0.05) { s.dx = ease(s.dx, vx / sp, dt * 12); s.dz = ease(s.dz, vz / sp, dt * 12); }
    if (moving) s.gph += dt * sp / stride; else { var near = Math.round(s.gph * 2) / 2 + 0.3; s.gph = ease(s.gph, near, dt * 4); } // stopping: settle with both feet down
    var stepLen = stride * duty * s.mv, w = o.width || 0.085, lift = (o.lift == null ? 0.07 : o.lift), slope = cl(o.slope || 0, -0.9, 0.9);
    for (var i = 0; i < 2; i++) {
      var u = frac(s.gph + (i ? 0.5 : 0)), al, up = 0, pitch = 0;
      if (u < duty) { var g = u / duty; al = (0.5 - g) * stepLen; pitch = (g < 0.12 ? -0.22 * (1 - g / 0.12) : g > 0.8 ? 0.45 * (g - 0.8) / 0.2 : 0) * s.mv; }
      else { var g2 = (u - duty) / (1 - duty); al = (-0.5 + sm(g2)) * stepLen; up = Math.sin(Math.PI * g2) * lift * s.mv; pitch = (0.45 * (1 - g2) - 0.3 * g2) * Math.sin(Math.PI * Math.min(1, g2 * 1.3 + 0.1)) * s.mv; }
      GFX[i] = (i ? 1 : -1) * w + s.dx * al; GFZ[i] = s.dz * al + (o.z0 || 0); GFY[i] = D.ankle + up + slope * al * (s.dz >= 0 ? 1 : -1) + (o.footY || 0); GFP[i] = pitch;
    }
    var n = m.N, sway = Math.cos(TAU * s.gph) * (o.sway == null ? 0.018 : o.sway) * s.mv; n.pelvis.position.x = m.rest.pelvis.x + sway;
    pelvisFit(m, s, D, GFX, GFY, GFZ, (o.drop || 0) + Math.abs(Math.sin(TAU * s.gph)) * 0.012 * s.mv, dt);
    legIK(m, 'L', -1, GFX[0], GFY[0], GFZ[0], m.fig, GFP[0]); legIK(m, 'R', 1, GFX[1], GFY[1], GFZ[1], m.fig, GFP[1]);
    return s.gph;
  }
  function stepf(x) { var f = Math.floor(x); return f + sm((x - f) / 0.45); }
  function stepArc(x) { var r = frac(x); return r < 0.45 ? Math.sin(Math.PI * r / 0.45) : 0; }

  var POSE = {};
  // ---------- swimming. o: speed (world units/s), under (true below the surface), surf (water surface above the
  // figure's origin, world units), tow (one arm holds someone), phase (optional stroke phase in cycles)
  POSE.swim = function (m, s, o, dt, t) {
    var n = m.N, D = dims(m), sc = m.fig.scale.y || 1, surf = (o.surf == null ? 0.8 : o.surf) / sc, sp = o.speed || 0;
    if (s.ph == null) { s.ph = seed(m) * 3; s.mv = sp > 0.5 ? 1 : 0; s.un = o.under ? 1 : 0; }
    s.mv = ease(s.mv, cl((sp - 0.2) / 0.6, 0, 1), dt * 3.2); s.un = ease(s.un, o.under ? 1 : 0, dt * (o.under ? 3.4 : 2.6));
    // (agent/swim) bank: lean into a turn; tight: face tipped up to a low ceiling; hold: one hand on a rail or a door frame
    s.bk = ease(s.bk || 0, cl(o.bank || 0, -0.6, 0.6), dt * 5); s.tg = ease(s.tg || 0, o.tight ? 1 : 0, dt * 3); s.hk = ease(s.hk || 0, o.hold ? 1 : 0, dt * 6);
    var bk = s.bk, tg = s.tg, hk = s.hk;
    if (o.phase != null) s.ph = o.phase; else s.ph += dt * lerp(0.6, 0.82, cl(sp / 1.6, 0, 1)) * (0.4 + 0.6 * s.mv);
    var ph = s.ph, tt = t + seed(m) * 9;
    reset(m);
    // treading water: upright, chin at the surface, hands sculling, legs turning like an egg beater
    var a = tt * 3.3, b = tt * 4.3;
    n.pelvis.rotation.set(0.14 + 0.04 * Math.sin(tt * 1.7), 0.1 * Math.sin(tt * 0.9), 0); n.pelvis.position.y = surf - (D.neckY - m.rest.pelvis.y) + 0.015 + 0.02 * Math.sin(tt * 2.1);
    spineSet(n, -0.1, 0, 0); n.neck.rotation.x = -0.18; n.head.rotation.set(-0.22 + Math.sin(tt * 1.3) * 0.04, Math.sin(tt * 0.6) * 0.3, 0);
    SD.forEach(function (sd) {
      var S = sd[0], sg = sd[1], bb = b + (sg > 0 ? 0 : Math.PI);
      n['shoulder' + S].rotation.set(-0.38 + 0.12 * Math.cos(a), sg * 0.3 * Math.sin(a), sg * (1.18 + 0.2 * Math.sin(a))); n['elbow' + S].rotation.x = -0.6 - 0.28 * Math.cos(a); n['wrist' + S].rotation.set(0.2, 0, sg * 0.3 * Math.cos(a));
      n['hip' + S].rotation.set(-0.75 + 0.3 * Math.sin(bb), 0, sg * (0.38 + 0.14 * Math.cos(bb))); n['knee' + S].rotation.x = 1.3 + 0.45 * Math.cos(bb); n['ankle' + S].rotation.x = 0.3; n['foot' + S].rotation.x = 0.2;
    });
    // (agent/ezra) scull: his hands out wide and flat AT the surface (o.wl: the true waterline above his origin), sweeping
    // out and in, so treading water is a head and two working hands, not a head alone
    if (o.scull) { var a2 = tt * 2.7, wl = (o.wl == null ? surf : o.wl / sc); SD.forEach(function (sd) { var S = sd[0], sg = sd[1], ph2 = a2 + (sg > 0 ? 0 : 0.5);
      armIK(m, S, sg, sg * (0.41 + 0.08 * Math.sin(ph2)), wl + 0.004 + 0.01 * Math.sin(2 * ph2), 0.12 + 0.13 * Math.cos(ph2), m.fig, sg * 1, 0.7, -0.35); n['wrist' + S].rotation.set(0.1, 0, sg * 0.35 * Math.cos(ph2)); }); m.curlL = m.curlR = 0.05; }
    // (lead) moving, but not lying flat yet (or coming upright to stand): he leans the way he goes and rides with his chin up
    if (o.prone != null) { var go = s.mv * (1 - s.un) * (1 - hk); n.pelvis.rotation.x += 0.42 * go; spineSet(n, -0.1 + 0.12 * go, 0, 0); n.neck.rotation.x -= 0.22 * go; n.head.rotation.x -= 0.2 * go; n.pelvis.position.y += 0.15 * go; }
    n.pelvis.rotation.z -= bk * 0.35; n.pelvis.position.y -= 0.05 * tg; n.neck.rotation.x -= 0.3 * tg; n.head.rotation.x -= 0.38 * tg;
    // (agent/ezra) holding on in a current: his body streams out behind the hand that has the wall (the page puts the hand there)
    if (hk > 0.01 && o.trail) { var tr = hk * cl(o.trail, 0, 1); n.pelvis.rotation.x += 0.7 * tr; n.pelvis.position.y += 0.15 * tr; /* tipped forward his head would go under: he rides higher */ spineSet(n, -0.1 - 0.3 * tr, 0, 0); n.neck.rotation.x -= 0.3 * tr; SD.forEach(function (sd) { var S = sd[0], lb2 = tt * 6 + (sd[1] > 0 ? 0 : Math.PI); n['hip' + S].rotation.x = lerp(n['hip' + S].rotation.x, 0.12 + 0.14 * Math.sin(lb2), tr); n['knee' + S].rotation.x = lerp(n['knee' + S].rotation.x, 0.3 + 0.2 * Math.cos(lb2), tr); }); }
    if (hk > 0.01 && !o.grip) { var hs = n.shoulderL.rotation, he = n.elbowL.rotation; hs.set(lerp(hs.x, -1.75, hk), lerp(hs.y, 0, hk), lerp(hs.z, -0.2, hk)); he.x = lerp(he.x, -0.3, hk); n.pelvis.rotation.x += 0.12 * hk; }
    // head-up front crawl on the surface: reach, catch, pull under the body, elbow-high recovery; the body rolls
    if (o.prone == null) s.pr = s.pr == null ? 0.15 : ease(s.pr, 1, dt * 2); else s.pr = s.pr == null ? o.prone : ease(s.pr, o.prone, dt * 8); // (lead) prone: how flat the water lets him lie yet
    layer(m, s.mv * (1 - s.un) * s.pr, function () {
      reset(m); var pR = frac(ph), roll = 0.36 * Math.cos(TAU * (pR - 0.775));
      roll -= bk * 0.8; n.pelvis.rotation.set(1.36, roll, 0); n.pelvis.position.y = surf - 0.1 + (o.rise || 0) / sc * (1 - tg) - 0.05 * tg + 0.012 * Math.sin(TAU * ph * 2);
      spineSet(n, -0.2, roll * 0.5, 0); n.neck.rotation.set(-0.55, -roll * 0.6, 0); n.head.rotation.set(-0.5, -roll * 0.5, 0);
      SD.forEach(function (sd) {
        var S = sd[0], sg = sd[1], p = frac(ph + (sg > 0 ? 0 : 0.5)), u, sh = n['shoulder' + S], kk = TAU * 3 * ph + (sg > 0 ? 0 : Math.PI);
        if (o.tow && sg > 0) { sh.rotation.set(0.45, 0, 0.35); n['elbow' + S].rotation.x = -0.5; m.curlR = 0.9; }
        else if (p < 0.55) { u = p / 0.55; sh.rotation.set(-2.85 + 2.85 * Math.pow(u, 1.25), 0, sg * (0.1 + 0.12 * Math.sin(Math.PI * u))); n['elbow' + S].rotation.x = -(0.2 + 0.9 * Math.sin(Math.PI * u)); n['wrist' + S].rotation.x = 0.25; }
        else { u = (p - 0.55) / 0.45; sh.rotation.set(-2.85 * sm(u), 0, sg * (0.1 + 1.75 * Math.pow(Math.sin(Math.PI * u), 0.8))); n['elbow' + S].rotation.x = -(0.25 + 1.15 * Math.sin(Math.PI * u)); n['wrist' + S].rotation.x = -0.2; }
        n['hip' + S].rotation.set(0.12 + 0.26 * Math.sin(kk), 0, sg * 0.04); n['knee' + S].rotation.x = 0.12 + 0.32 * Math.max(0, -Math.cos(kk)); n['ankle' + S].rotation.x = 0.65; n['foot' + S].rotation.x = 0.3;
      });
    });
    // under water, holding still: hanging in the water, hands sculling wide, legs trailing
    var floor = (o.floor == null ? -0.2 : o.floor) / sc, deep = Math.max(floor + 0.34, surf - 0.42);
    layer(m, s.un, function () {
      reset(m); var sl = tt * 1.9;
      n.pelvis.rotation.set(1.02 + 0.05 * Math.sin(tt * 1.1), 0.06 * Math.sin(tt * 0.8), 0); n.pelvis.position.y = deep + 0.03 + 0.02 * Math.sin(tt * 1.4);
      spineSet(n, -0.2, 0, 0); n.neck.rotation.x = -0.3; n.head.rotation.set(-0.3, Math.sin(tt * 0.5) * 0.35, 0);
      SD.forEach(function (sd) {
        var S = sd[0], sg = sd[1], lb = tt * 2.2 + (sg > 0 ? 0 : Math.PI);
        n['shoulder' + S].rotation.set(-1.25 + 0.15 * Math.cos(sl), 0, sg * (0.85 + 0.3 * Math.sin(sl))); n['elbow' + S].rotation.x = -0.55 - 0.25 * Math.cos(sl); n['wrist' + S].rotation.set(0.25, 0, sg * 0.35 * Math.cos(sl));
        n['hip' + S].rotation.set(0.05 + 0.22 * Math.sin(lb), 0, sg * 0.12); n['knee' + S].rotation.x = 0.45 + 0.3 * Math.cos(lb); n['ankle' + S].rotation.x = 0.55; n['foot' + S].rotation.x = 0.3;
      });
    });
    // under water, moving: breaststroke. Pull, fold, frog kick, glide.
    layer(m, s.un * s.mv, function () {
      reset(m); var p = frac(ph * 0.8), glide = p > 0.66 ? 1 : 0;
      n.pelvis.rotation.set(1.42 + 0.08 * Math.sin(TAU * p) - cl((o.vy || 0) * 0.5, -0.5, 0.5), -bk * 0.9, 0); n.pelvis.position.y = deep - 0.03 * glide;
      var hd = p < 0.3 ? Math.sin(Math.PI * p / 0.3) : 0; spineSet(n, -0.12 - 0.1 * hd, 0, 0); n.neck.rotation.x = -0.4 - 0.1 * hd; n.head.rotation.x = -0.38;
      var ar = kf(BR_ARM, p), ax = ar[0], az = ar[1], ae = ar[2], lg = kf(BR_LEG, p), lx = lg[0], lz = lg[1], lk = lg[2], la = lg[3];
      SD.forEach(function (sd) {
        var S = sd[0], sg = sd[1];
        if (o.tow && sg > 0) { n.shoulderR.rotation.set(0.45, 0, 0.35); n.elbowR.rotation.x = -0.5; m.curlR = 0.9; }
        else { n['shoulder' + S].rotation.set(ax, 0, sg * az); n['elbow' + S].rotation.x = ae; n['wrist' + S].rotation.x = 0.15; }
        n['hip' + S].rotation.set(lx, 0, sg * lz); n['knee' + S].rotation.x = lk; n['ankle' + S].rotation.x = la; n['foot' + S].rotation.x = la > 0 ? 0.3 : 0;
      });
    });
    // (agent/ezra) just up from a long dive: chest heaving, coughing, shaking the water out of his face
    if (o.heave || o.cough) A.heave(m, o.heave || 0, t, o.cough || 0);
    if (o.shake) { n.head.rotation.y += Math.sin(t * 34) * 0.5 * o.shake; n.neck.rotation.z += Math.sin(t * 34 + 1) * 0.12 * o.shake; }
    if (m.curlL == null) m.curlL = 0.12; if (m.curlR == null) m.curlR = 0.12;
  };
  var BR_ARM = [[0, -2.95, 0.08, -0.05], [0.3, -1.5, 1.15, -1.0], [0.46, -0.95, 0.22, -2.2], [0.64, -2.95, 0.08, -0.05], [1, -2.95, 0.08, -0.05]];
  var BR_LEG = [[0, 0.06, 0.05, 0.06, 0.65], [0.3, 0.06, 0.05, 0.06, 0.65], [0.5, -0.78, 0.55, 1.9, -0.35], [0.58, -0.35, 0.78, 0.7, -0.3], [0.68, 0.06, 0.05, 0.06, 0.65], [1, 0.06, 0.05, 0.06, 0.65]];

  // ---------- wading. o: d (depth in metres as the page counts it), surf (surface height above the origin, world
  // units), vx, vz (own-frame velocity)
  POSE.wade = function (m, s, o, dt, t) {
    var n = m.N, d = o.d || 0, sc = m.fig.scale.y || 1, sp = Math.hypot(o.vx || 0, o.vz || 0), mvk = cl(sp / 1.2, 0, 1), surf = (o.surf == null ? d * 0.5 : o.surf) / sc;
    var k1 = sm((d - 0.22) / 0.4), k2 = sm((d - 0.85) / 0.45), k3 = sm((d - 1.2) / 0.3), a = TAU * (s.gph || 0), sa = Math.sin(a), ca = Math.cos(a);
    // (lead) the last of the wade runs into the swim: he sinks to his shoulders and leans into it, feet still reaching for the floor
    var k4 = o.deep ? sm((d - 1.25) / 0.5) : 0, ln = k4 * (0.12 + 0.4 * mvk);
    reset(m);
    n.pelvis.rotation.set(ln * 0.6 + 0.05 * k1 + 0.14 * k2 * mvk, 0.13 * ca * mvk * (1 + 0.5 * k2), 0);
    spineSet(n, ln * 0.5 + 0.1 * k1 + 0.16 * k2 * mvk, (-0.16 * (1 - k2) + 0.3 * k2) * ca * mvk, 0.05 * sa * mvk * k2);
    n.neck.rotation.x = -0.05 * k1 - 0.2 * k3 - ln * 0.45; n.head.rotation.x = -0.05 * k2 - 0.25 * k3 - ln * 0.4;
    SD.forEach(function (sd) {
      var S = sd[0], sg = sd[1], sw = -sg * ca * mvk, sh = n['shoulder' + S];
      // knee deep: arms out for balance, swinging against the legs. waist deep: elbows high, hands clear of the water,
      // the shoulders driving each step. chest deep: hands sweep the surface ahead.
      var x = lerp(lerp(-0.1 - 0.42 * sw, -0.28 - 0.3 * sw, k2), -0.9 - 0.12 * sw, k3), z = lerp(lerp(0.3 + 0.22 * k1, 1.0, k2), 0.85 + 0.3 * Math.sin(a * 0.5 + sg), k3), el = lerp(lerp(-0.45 - 0.3 * k1, -1.45, k2), -0.7, k3);
      sh.rotation.set(x, 0, sg * z); n['elbow' + S].rotation.x = el; n['wrist' + S].rotation.x = 0.1 + 0.3 * k3;
    });
    if (o.child) { n.shoulderR.rotation.set(-0.75 - 0.35 * k3, 0, 0.5); n.elbowR.rotation.x = -1.55; n.wristR.rotation.x = 0.3; n.shoulderL.rotation.set(-0.95 - 0.35 * k3, 0.35, 0.22); n.elbowL.rotation.x = -1.35; } // (lead) a child on the hip, held higher as the water comes up
    var liftH = lerp(0.07, Math.min(0.2, surf * 0.7 + 0.04), k1) * (1 - 0.78 * k2);
    gait(m, s, { vx: o.vx, vz: o.vz, lift: liftH, width: 0.085 + 0.035 * k2, drop: 0.015 + 0.03 * k1 + 0.02 * k2 + 0.08 * k4 + (o.lift || 0) / sc * k4, footY: -(o.lift || 0) / sc, z0: -0.1 * ln, duty: 0.6 + 0.05 * k2, strideK: 0.9 - 0.15 * k2, sway: 0.02 + 0.02 * k2 }, dt);
    m.curlL = m.curlR = 0.25;
  };

  // ---------- carrying. o: mode 'shoulder' (a person over the right shoulder) | 'child' (on the right hip) |
  // 'hold' (a prop in both hands, o.hw half its width, o.hy its height) | 'load' (arms full), vx, vz, tired
  POSE.carry = function (m, s, o, dt, t) {
    var n = m.N, sp = Math.hypot(o.vx || 0, o.vz || 0), mvk = cl(sp / 1.2, 0, 1), a = TAU * (s.gph || 0), sa = Math.sin(a), ca = Math.cos(a), md = o.mode, heavy = md === 'shoulder' ? 1 : md === 'child' ? 0.45 : 0.6, br = Math.sin(t * 2.6) * 0.012 * (1 + (o.tired || 0));
    reset(m);
    if (md === 'shoulder') {
      n.pelvis.rotation.set(0.1, 0.06 * ca * mvk, 0.05 * sa * mvk - 0.03); spineSet(n, 0.3 + br, 0.04 * ca * mvk, -0.1); n.neck.rotation.set(-0.15, 0, 0.12); n.head.rotation.set(-0.1, -0.2, 0.08);
      n.shoulderR.rotation.set(-1.0, 0, 0.3); n.elbowR.rotation.x = -1.95; n.wristR.rotation.x = 0.2; m.curlR = 0.8;
      n.shoulderL.rotation.set(-0.25 + 0.3 * ca * mvk, 0, -0.42); n.elbowL.rotation.x = -0.55; m.curlL = 0.4;
    } else if (md === 'child') {
      n.pelvis.rotation.set(0.02, 0.07 * ca * mvk - 0.12, 0.07 + 0.04 * sa * mvk); spineSet(n, -0.06 + br, 0.1, -0.2); n.neck.rotation.set(0, 0.15, 0.08); n.head.rotation.set(0.05, 0.2, 0.06);
      n.shoulderR.rotation.set(-0.75, 0, 0.5); n.elbowR.rotation.x = -1.55; n.wristR.rotation.x = 0.3; m.curlR = 0.6;
      n.shoulderL.rotation.set(-0.95, 0.35, 0.22); n.elbowL.rotation.x = -1.35; m.curlL = 0.5;
    } else {
      n.pelvis.rotation.set(-0.03, 0.06 * ca * mvk, 0.03 * sa * mvk); spineSet(n, -0.08 + br, 0, 0); n.head.rotation.x = 0.05;
      if (md === 'hold') { var hw = (o.hw || 0.17) + 0.02, hy = o.hy || 0.56, hz = o.hz || 0.36; armIK(m, 'L', -1, -hw, hy, hz, m.fig, -0.8, -0.6, -0.4); armIK(m, 'R', 1, hw, hy, hz, m.fig, 0.8, -0.6, -0.4); n.wristL.rotation.z = -0.5; n.wristR.rotation.z = 0.5; m.curlL = m.curlR = 0.55; }
      else { n.shoulderL.rotation.set(-1.05, 0, 0.32); n.shoulderR.rotation.set(-1.05, 0, -0.32); n.elbowL.rotation.x = n.elbowR.rotation.x = -1.25; m.curlL = m.curlR = 0.6; }
    }
    gait(m, s, { vx: o.vx, vz: o.vz, lift: 0.06, width: 0.095 + 0.03 * heavy, drop: 0.02 + 0.05 * heavy + 0.02 * (o.tired || 0), duty: 0.62 + 0.04 * heavy, strideK: 1 - 0.22 * heavy, sway: 0.02 + 0.025 * heavy }, dt);
  };

  // ---------- pushing and dragging something heavy. o: dist (to its near face, straight ahead, world units), h
  // (grip height), vx, vz (own-frame velocity: forward pushes, backward drags)
  POSE.push = function (m, s, o, dt, t) {
    var n = m.N, D = dims(m), sc = m.fig.scale.y || 1, vz = o.vz || 0, sp = Math.hypot(o.vx || 0, vz);
    s.dir = ease(s.dir == null ? 1 : s.dir, vz < -0.1 ? -1 : vz > 0.1 ? 1 : (s.dir || 1), dt * 5); var pk = cl(s.dir * 0.5 + 0.5, 0, 1), eff = cl(sp / 0.6, 0, 1), heave = Math.max(0, Math.sin(t * 5.2)) * 0.05 * (0.4 + 0.6 * eff);
    var dist = cl((o.dist == null ? 0.5 : o.dist) / sc, 0.3, 0.62), a = TAU * (s.gph || 0);
    reset(m);
    // pushing: the whole body behind the hands, hips low and back, driving off the rear leg. dragging: sat back on the heels.
    var pitch = lerp(-0.2, 0.52 + heave, pk), back = lerp(0.2, 0.3, pk) - (0.62 - dist) * 0.5;
    n.pelvis.rotation.set(pitch, 0.05 * Math.cos(a) * eff, 0); n.pelvis.position.z = m.rest.pelvis.z - back;
    spineSet(n, lerp(-0.12, 0.2, pk), 0, 0); n.neck.rotation.x = lerp(0.1, -0.3, pk); n.head.rotation.x = lerp(0.15, -0.3, pk);
    var hy = (o.h || 0.62) / sc + lerp(0.02, 0, pk), hx = 0.16;
    armIK(m, 'L', -1, -hx, hy, dist - 0.02, m.fig, -0.9, -0.5, -0.5); armIK(m, 'R', 1, hx, hy, dist - 0.02, m.fig, 0.9, -0.5, -0.5);
    n.wristL.rotation.x = n.wristR.rotation.x = lerp(0.2, -0.9, pk); m.curlL = m.curlR = lerp(0.95, 0.15, pk);
    gait(m, s, { vx: o.vx, vz: vz, lift: 0.035, width: 0.11, drop: lerp(0.1, 0.07, pk), duty: 0.68, stride: 0.62, z0: -back - lerp(-0.12, 0.1, pk), sway: 0.012 }, dt);
  };

  // ---------- picking a thing up off the floor with both hands. o: k 0..1, px, py, pz (where it is, figure frame,
  // world units), hy, hz (where it is held)
  POSE.pickup = function (m, s, o, dt, t) {
    var n = m.N, D = dims(m), sc = m.fig.scale.y || 1, k = cl(o.k || 0, 0, 1), down = sm(k / 0.42) * (1 - sm((k - 0.5) / 0.45)), got = sm((k - 0.42) / 0.3);
    reset(m);
    n.pelvis.rotation.set(0.5 * down, 0, 0); n.pelvis.position.z = m.rest.pelvis.z - 0.1 * down; spineSet(n, 0.55 * down, 0, 0); n.neck.rotation.x = -0.2 * down; n.head.rotation.x = 0.25 * down;
    var px = (o.px || 0) / sc, py = Math.max(0.12, (o.py == null ? 0.2 : o.py) / sc), pz = cl((o.pz == null ? 0.45 : o.pz) / sc, 0.25, 0.6), hy = (o.hy || 0.56) / sc, hz = (o.hz || 0.36) / sc, hw = o.hw ? o.hw / sc : 0.17;
    var x = lerp(px, o.hx ? o.hx / sc : 0, got), y = lerp(py, hy, got), z = lerp(pz, hz, got);
    armIK(m, 'L', -1, x - hw, y, z, m.fig, -0.8, -0.3, -0.6); armIK(m, 'R', 1, x + hw, y, z, m.fig, 0.8, -0.3, -0.6); n.wristL.rotation.z = -0.5; n.wristR.rotation.z = 0.5; m.curlL = m.curlR = 0.2 + 0.4 * got;
    if (o.one) { n.wristR.rotation.z = 0; m.curlR = 0.2 + 0.8 * got; n.shoulderL.rotation.set(-0.5 * down, 0, -0.3 - 0.3 * down); n.elbowL.rotation.set(-0.5, 0, 0); n.wristL.rotation.set(0, 0, 0); m.curlL = 0.3; } // (agent/lift) one hand takes it; the other arm rides out
    var drop = 0.3 * down, fx = [-0.12, 0.1], fz = [0.1 * down, -0.12 * down], fy = [D.ankle, D.ankle]; pelvisFit(m, s, D, fx, fy, fz, drop, dt);
    legIK(m, 'L', -1, fx[0], fy[0], fz[0], m.fig, 0); legIK(m, 'R', 1, fx[1], fy[1], fz[1], m.fig, 0.25 * down);
  };
  // ---------- a two-handed throw from the chest: step in, drive the arms out and up, follow through. o: k 0..1
  POSE['throw'] = function (m, s, o, dt, t) {
    var n = m.N, D = dims(m), k = cl(o.k || 0, 0, 1), out = sm(k / 0.22), rec = sm((k - 0.45) / 0.55), ext = out * (1 - rec), lunge = sm(k / 0.3) * (1 - rec);
    reset(m);
    n.pelvis.rotation.set(0.22 * ext, -0.12 * ext, 0); n.pelvis.position.z = m.rest.pelvis.z + 0.08 * lunge; spineSet(n, 0.3 * ext - 0.1 * (1 - out), -0.1 * ext, 0); n.head.rotation.x = -0.15 * ext;
    SD.forEach(function (sd) { var S = sd[0], sg = sd[1]; n['shoulder' + S].rotation.set(lerp(-1.0, -1.85, ext) + 0.9 * rec, 0, sg * lerp(-0.25, 0.12, ext)); n['elbow' + S].rotation.x = lerp(-1.6, -0.12, ext) - 0.3 * rec; n['wrist' + S].rotation.x = lerp(-0.5, 0.5, ext); });
    m.curlL = m.curlR = 0.15;
    var fx = [-0.09, 0.1], fz = [0.3 * lunge, -0.14 * lunge], fy = [D.ankle + 0.05 * Math.sin(Math.PI * cl(k / 0.3, 0, 1)), D.ankle]; pelvisFit(m, s, D, fx, fy, fz, 0.05 * lunge, dt);
    legIK(m, 'L', -1, fx[0], fy[0], fz[0], m.fig, 0); legIK(m, 'R', 1, fx[1], fy[1], fz[1], m.fig, 0.35 * lunge);
  };

  // ---------- a hatch ladder. o: y (how high the figure's origin is up the ladder, world units), z (the rungs'
  // plane, in the figure's untuned spot frame), x (the ladder's centre there), sp (rung spacing), y0 (first rung), dir
  POSE.ladder = function (m, s, o, dt, t) {
    var n = m.N, D = dims(m), sp = o.sp || 0.3, y0 = o.y0 == null ? 0.25 : o.y0, c = (o.y || 0) / (2 * sp), z = o.z == null ? -0.26 : o.z, x0 = o.x || 0, R = m.root, zs = z < 0 ? 1 : -1;
    reset(m);
    var bob = Math.sin(TAU * c * 2), sw = Math.cos(TAU * c);
    n.pelvis.rotation.set(-0.1, 0.1 * sw, 0.05 * sw); n.pelvis.position.x = m.rest.pelvis.x + 0.022 * sw; n.pelvis.position.z = m.rest.pelvis.z + 0.02; n.pelvis.position.y = m.rest.pelvis.y - 0.03 + 0.012 * bob;
    spineSet(n, 0.16, -0.08 * sw, -0.04 * sw); n.neck.rotation.x = o.dir < 0 ? 0.25 : -0.3; n.head.rotation.x = o.dir < 0 ? 0.3 : -0.28;
    var iL = 2 * stepf(c) - 1, iR = 2 * stepf(c - 0.5), hR = 2 * stepf(c) + 3, hL = 2 * stepf(c - 0.5) + 4, aL = stepArc(c), aR = stepArc(c - 0.5);
    // a limb coming off its rung swings clear of the ladder, toward the body
    legIK(m, 'L', -1, x0 - 0.1, y0 + sp * iL + 0.05 - (o.y || 0), z + zs * (0.075 + 0.07 * aL), R, -0.12 + 0.35 * aL, 0, -0.75, 0, 1);
    legIK(m, 'R', 1, x0 + 0.1, y0 + sp * iR + 0.05 - (o.y || 0), z + zs * (0.075 + 0.07 * aR), R, -0.12 + 0.35 * aR, 0, 0.75, 0, 1);
    armIK(m, 'L', -1, x0 - 0.13, y0 + sp * hL - (o.y || 0), z + zs * (0.04 + 0.08 * aR), R, -0.7, -0.7, -0.6);
    armIK(m, 'R', 1, x0 + 0.13, y0 + sp * hR - (o.y || 0), z + zs * (0.04 + 0.08 * aL), R, 0.7, -0.7, -0.6);
    n.wristL.rotation.x = n.wristR.rotation.x = -0.5; m.curlL = aR > 0.2 ? 0.35 : 0.95; m.curlR = aL > 0.2 ? 0.35 : 0.95;
  };
  // ---------- feet on the treads of a stair (legs and hips only). o: sk (how many treads up the figure is), run,
  // rise, N (treads), ry, rz (the figure's origin in the stair's frame), tired
  A.treads = function (m, o) {
    if (!m.N || !m.rest) return; var n = m.N, D = dims(m), s = m._tr || (m._tr = {}), N = o.N || 12, run = o.run, rise = o.rise, sk = o.sk, sc = m.fig.scale.y || 1;
    var fx = GFX, fy = GFY, fz = GFZ, ar = [0, 0];
    for (var i = 0; i < 2; i++) {
      var c = (sk - 1.05 - i) / 2, tr = 2 * stepf(c) + i, a = stepArc(c); ar[i] = a;
      var trc = cl(tr, -1, N), zz = run * (trc + 0.5), yy = rise * cl(trc + 1, 0, N); if (tr < -1) zz = run * (tr + 0.5); if (tr > N) zz = run * (tr + 0.5);
      fx[i] = (i ? 1 : -1) * 0.085; fy[i] = (yy - o.ry) / sc + D.ankle + 0.07 * a; fz[i] = (zz - o.rz) / sc;
    }
    // root frame is not turned with the figure: express the feet in the figure's frame for the pelvis fit
    var cy = Math.cos(m.fig.rotation.y) >= 0 ? 1 : -1;
    n.pelvis.position.x = m.rest.pelvis.x; n.pelvis.position.z = m.rest.pelvis.z; fz[0] *= cy; fz[1] *= cy; if (cy < 0) { var tx = fx[0]; fx[0] = -fx[1]; fx[1] = -tx; var ty = fy[0]; fy[0] = fy[1]; fy[1] = ty; var tz = fz[0]; fz[0] = fz[1]; fz[1] = tz; var ta = ar[0]; ar[0] = ar[1]; ar[1] = ta; }
    pelvisFit(m, s, D, fx, fy, fz, 0.03, 1 / 60);
    legIK(m, 'L', -1, fx[0], fy[0], fz[0], m.fig, 0.35 * ar[0]); legIK(m, 'R', 1, fx[1], fy[1], fz[1], m.fig, 0.35 * ar[1]);
  };
  // ---------- walking on a slope of steps in the world (the stairwells you walk up). o: vx, vz, slope (rise per unit
  // forward), rail (+1 right hand on a rail, -1 left, 0 none)
  POSE.stairwalk = function (m, s, o, dt, t) {
    var n = m.N, sp = Math.hypot(o.vx || 0, o.vz || 0), mvk = cl(sp / 1.2, 0, 1), a = TAU * (s.gph || 0), ca = Math.cos(a), up = cl((o.slope || 0) * 2, -1, 1);
    reset(m);
    n.pelvis.rotation.set(0.05 + 0.1 * Math.max(0, up), 0.1 * ca * mvk, 0); spineSet(n, 0.1 + 0.16 * Math.max(0, up) - 0.06 * Math.max(0, -up), -0.12 * ca * mvk, 0); n.head.rotation.x = up > 0 ? -0.05 : 0.3;
    SD.forEach(function (sd) { var S = sd[0], sg = sd[1], sw = -sg * ca * mvk; n['shoulder' + S].rotation.set(-0.1 - 0.45 * sw, 0, sg * 0.12); n['elbow' + S].rotation.x = -0.5 - 0.3 * Math.max(0, sw); });
    if (o.rail) { var S2 = o.rail > 0 ? 'R' : 'L'; n['shoulder' + S2].rotation.set(-0.6 + 0.08 * Math.sin(a), 0, o.rail * 0.5); n['elbow' + S2].rotation.x = -0.6; if (o.rail > 0) m.curlR = 0.85; else m.curlL = 0.85; }
    gait(m, s, { vx: o.vx, vz: o.vz, slope: o.slope, lift: 0.1 + 0.08 * Math.abs(up), width: 0.085, drop: 0.03 + 0.03 * Math.abs(up), duty: 0.6, stride: cl(0.5 + 0.22 * sp, 0.6, 0.95) }, dt);
  };

  // ---------- a one-hand vault over wreckage. o: k 0..1, hand ([x, y, z] on the deck where the left hand plants, or
  // null), load (carrying someone: lower, both feet together)
  POSE.vault = function (m, s, o, dt, t) {
    var n = m.N, D = dims(m), k = cl(o.k || 0, 0, 1), plant = sm(k / 0.22), tuck = Math.sin(Math.PI * cl((k - 0.08) / 0.84, 0, 1)), land = sm((k - 0.72) / 0.28), tk = Math.pow(tuck, 0.8), ld = o.load ? 0.6 : 1;
    reset(m);
    n.pelvis.rotation.set(0.3 * plant * (1 - land) + 0.2 * Math.sin(Math.PI * land), 0.45 * tk * ld, 0.55 * tk * ld); n.pelvis.position.y = m.rest.pelvis.y - 0.04 * tk - 0.1 * Math.sin(Math.PI * land) * (k > 0.72 ? 1 : 0);
    spineSet(n, 0.25 * plant * (1 - land), -0.2 * tk, -0.4 * tk * ld); n.neck.rotation.set(-0.1, -0.15 * tk, -0.12 * tk); n.head.rotation.set(-0.05, -0.2 * tk, 0);
    n.hipL.rotation.set(-0.85 * tk - 0.35 * Math.sin(Math.PI * land), 0, -0.1 * tk); n.kneeL.rotation.x = 1.25 * tk + 0.6 * Math.sin(Math.PI * land); n.ankleL.rotation.x = 0.4 * tk;
    n.hipR.rotation.set(-1.25 * tk - 0.3 * Math.sin(Math.PI * land), 0, 0.25 * tk); n.kneeR.rotation.x = 1.6 * tk + 0.6 * Math.sin(Math.PI * land); n.ankleR.rotation.x = 0.4 * tk;
    n.shoulderR.rotation.set(-0.5 * tk + 0.3 * land, 0, 0.25 + 0.95 * tk); n.elbowR.rotation.x = -0.45 - 0.3 * tk; m.curlR = 0.3;
    n.shoulderL.rotation.set(-0.9 * plant * (1 - land), 0, -0.2 - 0.25 * tk); n.elbowL.rotation.x = -0.3;
    var hw = sm((k - 0.08) / 0.14) * (1 - sm((k - 0.7) / 0.16));
    if (o.hand && hw > 0.01) layer(m, hw, function () { armIK(m, 'L', -1, o.hand[0], o.hand[1], o.hand[2], m.root.parent, -0.8, -0.2, -0.7); n.wristL.rotation.x = -1.1; });
    m.curlL = 0.15 + 0.3 * (1 - hw);
  };

  // ---------- braced against a wall or a rail while the water hits or the ship lurches. o: wx, wz (the nearest wall
  // point in the figure's own frame, world units) or null, h (hand height), hit (0..1 how hard it is pulling)
  POSE.brace = function (m, s, o, dt, t) {
    var n = m.N, D = dims(m), sc = m.fig.scale.y || 1, hit = cl(o.hit || 0, 0, 1), sh = Math.sin(t * 31) * 0.012 * (0.3 + hit), wx = o.wx, wz = o.wz, has = wx != null, dl = has ? Math.hypot(wx, wz) || 1 : 1, ux = has ? wx / dl : 0, uz = has ? wz / dl : 1;
    reset(m);
    // lean into the wall, low and wide, head tucked
    n.pelvis.rotation.set(0.12 * uz + 0.1, 0, -0.14 * ux + sh); n.pelvis.position.x = m.rest.pelvis.x + ux * 0.05; n.pelvis.position.z = m.rest.pelvis.z + uz * 0.05;
    spineSet(n, 0.2 * uz + 0.12 + 0.1 * hit, 0, -0.2 * ux); n.neck.rotation.x = 0.2 + 0.15 * hit; n.head.rotation.set(0.2, -ux * 0.3, 0);
    var hy = (o.h || 0.95) / sc, reach = cl(dl / sc - 0.06, 0.2, 0.52);
    SD.forEach(function (sd) {
      var S = sd[0], sg = sd[1], side = -uz * sg, tx = ux * reach + (-uz) * sg * 0.17 * (has ? 1 : 0) + (has ? 0 : sg * 0.3), tz = uz * reach + ux * sg * 0.17 * (has ? 1 : 0);
      if (has) { armIK(m, S, sg, tx, hy + (sg > 0 ? 0.05 : -0.08), tz, m.fig, sg * 0.8, -0.8, -0.3); n['wrist' + S].rotation.x = -0.8; }
      else { n['shoulder' + S].rotation.set(-0.5, 0, sg * 0.75); n['elbow' + S].rotation.x = -0.9; }
    });
    m.curlL = m.curlR = has ? 0.1 : 0.9;
    var fx = [-0.2, 0.2], fz = [0.1 - 0.12 * uz, -0.14 - 0.1 * uz], fy = [D.ankle, D.ankle]; if (has) { fx[0] -= ux * 0.14; fx[1] -= ux * 0.14; }
    pelvisFit(m, s, D, fx, fy, fz, 0.1 + 0.04 * hit, dt);
    legIK(m, 'L', -1, fx[0], fy[0], fz[0], m.fig, 0, -0.35); legIK(m, 'R', 1, fx[1], fy[1], fz[1], m.fig, 0.15, 0.35);
  };
  // ---------- skidding on a wet, tilted deck: low, wide, arms out, feet braced across the slide. o: sx, sz (which way
  // he is sliding, own frame), k (how much)
  POSE.skid = function (m, s, o, dt, t) {
    var n = m.N, D = dims(m), k = cl(o.k == null ? 1 : o.k, 0, 1), sl = Math.hypot(o.sx || 0, o.sz || 0) || 1, ux = (o.sx || 0) / sl, uz = (o.sz || 1) / sl, w = Math.sin(t * 9) * 0.25;
    reset(m);
    n.pelvis.rotation.set(-0.12 * uz + 0.1, 0, 0.2 * ux); spineSet(n, 0.25 - 0.2 * uz, 0, 0.28 * ux); n.head.rotation.x = 0.15;
    n.shoulderL.rotation.set(-0.4 + w * 0.5, 0, -1.15 - w); n.shoulderR.rotation.set(-0.4 - w * 0.5, 0, 1.15 - w); n.elbowL.rotation.x = n.elbowR.rotation.x = -0.5; m.curlL = m.curlR = 0.1;
    var fx = [-0.17 + ux * 0.16, 0.17 + ux * 0.16], fz = [uz * 0.2 + 0.08, uz * 0.2 - 0.1], fy = [D.ankle, D.ankle];
    pelvisFit(m, s, D, fx, fy, fz, 0.12, dt); legIK(m, 'L', -1, fx[0], fy[0], fz[0], m.fig, -0.15); legIK(m, 'R', 1, fx[1], fy[1], fz[1], m.fig, -0.15);
  };


  /* ---------- (agent/ezra) out of the water onto things, and what the cold and a long dive do to him ----------
     haul    pulling himself up onto a table, a counter, a bunk: hands planted on the edge, press, a knee up, onto it.
             o: k 0..1, hl / hr ([x, y, z] on the deck: where each hand grips the edge), wet (legs kick in the water)
     perch   on top of it: crouched, sitting hugging his knees (sit 0..1), or lying curled where there is no headroom (low)
     cold    standing, arms wrapped round himself        winded   bent over, hands on his knees, chest heaving
     NH_ANIM.reach / shiver / heave are laid over whatever pose he is in.                                         */
  function crouchOn(m, s, D, dt) {
    var n = m.N, fx = [-0.12, 0.12], fz = [0.0, 0.13], fy = [D.ankle, D.ankle]; reset(m);
    n.pelvis.rotation.set(0.3, 0, 0); n.pelvis.position.z = m.rest.pelvis.z - 0.1; spineSet(n, 0.62, 0, 0); n.neck.rotation.x = -0.32; n.head.rotation.x = -0.3;
    pelvisFit(m, s, D, fx, fy, fz, 0.4, dt);
    legIK(m, 'L', -1, fx[0], fy[0], fz[0], m.fig, 0, -0.3); legIK(m, 'R', 1, fx[1], fy[1], fz[1], m.fig, 0.1, 0.3);
    armIK(m, 'L', -1, -0.27, 0.03, 0.2, m.fig, -0.8, -0.2, -0.6); n.wristL.rotation.x = -1.1; // a hand down on it for balance
    n.shoulderR.rotation.set(-0.95, 0, 0.2); n.elbowR.rotation.x = -1.0; // the other forearm on his knee
    m.curlL = 0.1; m.curlR = 0.5;
  }
  function sitOn(m, s, D, cold, t) {
    var n = m.N, br = Math.sin(t * 1.9); reset(m);
    n.pelvis.position.y = m.rest.pelvis.y - (D.hipY - 0.13); n.pelvis.position.z = m.rest.pelvis.z - 0.06; n.pelvis.rotation.set(-0.28, 0, 0);
    spineSet(n, 0.95 + 0.03 * br + 0.12 * cold, 0, 0); n.neck.rotation.x = 0.05 + 0.2 * cold; n.head.rotation.x = 0.1 + 0.25 * cold;
    legIK(m, 'L', -1, -0.1, D.ankle, 0.34, m.fig, 0, -0.1); legIK(m, 'R', 1, 0.1, D.ankle, 0.38, m.fig, 0, 0.1);
    // arms wrapped round his shins
    armIK(m, 'L', -1, 0.06, 0.25, 0.44, m.fig, -0.9, -0.5, 0.1); armIK(m, 'R', 1, -0.06, 0.29, 0.43, m.fig, 0.9, -0.5, 0.1);
    n.wristL.rotation.set(0, 0, 0.5); n.wristR.rotation.set(0, 0, -0.5); m.curlL = m.curlR = 0.7;
  }
  function lieOn(m, s, D, cold, t) {
    var n = m.N, br = Math.sin(t * 1.9); reset(m);
    // on his side, knees drawn up, an arm under his head
    n.pelvis.rotation.set(0, 0, 1.47); n.pelvis.position.y = m.rest.pelvis.y - (D.hipY - 0.17); n.pelvis.position.x = m.rest.pelvis.x + 0.22;
    spineSet(n, 0.55 + 0.03 * br, 0, -0.12); n.neck.rotation.set(0.2, 0, -0.25); n.head.rotation.set(0.1, 0, -0.2);
    n.hipL.rotation.set(-1.25, 0, 0); n.kneeL.rotation.x = 1.75; n.hipR.rotation.set(-1.05, 0, 0); n.kneeR.rotation.x = 1.55; n.ankleL.rotation.x = n.ankleR.rotation.x = 0.4;
    n.shoulderL.rotation.set(-2.5, 0, 0.2); n.elbowL.rotation.x = -2.2; n.shoulderR.rotation.set(-0.9, 0, -0.35); n.elbowR.rotation.x = -1.7; m.curlL = 0.3; m.curlR = 0.7;
  }
  POSE.perch = function (m, s, o, dt, t) {
    var D = dims(m), cold = cl(o.cold || 0, 0, 1);
    s.sit = ease(s.sit == null ? (o.sit ? 1 : 0) : s.sit, o.sit ? 1 : 0, dt * 2.2);
    if (o.low) { lieOn(m, s, D, cold, t); return; }
    crouchOn(m, s, D, dt); if (s.sit > 0.001) layer(m, sm(s.sit), function () { sitOn(m, s, D, cold, t); });
  };
  POSE.haul = function (m, s, o, dt, t) {
    var n = m.N, D = dims(m), k = cl(o.k || 0, 0, 1), reach = sm(k / 0.2), press = sm((k - 0.2) / 0.32), knee = sm((k - 0.48) / 0.24), up = sm((k - 0.74) / 0.26), grip = reach * (1 - sm((k - 0.8) / 0.16));
    var kick = o.wet ? Math.sin(t * 10) * (1 - knee) : 0;
    reset(m);
    n.pelvis.rotation.set(0.1 + 0.5 * press * (1 - 0.4 * knee), 0, -0.22 * knee); spineSet(n, 0.1 + 0.5 * press, 0, 0.1 * knee); n.neck.rotation.x = -0.25 - 0.2 * press; n.head.rotation.x = -0.2;
    // the legs hang and kick, then one knee comes up onto the edge
    n.hipL.rotation.set(0.15 + 0.28 * kick + 0.1 * press - 0.35 * knee, 0, -0.05); n.kneeL.rotation.x = 0.25 + 0.3 * Math.max(0, -kick) + 0.3 * knee; n.ankleL.rotation.x = 0.5;
    n.hipR.rotation.set(0.15 - 0.28 * kick + 0.1 * press * (1 - knee) - 1.75 * knee, 0, 0.55 * knee); n.kneeR.rotation.x = 0.25 + 0.3 * Math.max(0, kick) + 1.75 * knee; n.ankleR.rotation.x = 0.5 * (1 - knee);
    SD.forEach(function (sd) { var S = sd[0], sg = sd[1]; n['shoulder' + S].rotation.set(-2.5 * reach + 1.3 * press, 0, sg * 0.25); n['elbow' + S].rotation.x = -0.5 - 0.5 * press; });
    if (grip > 0.01 && o.hl && o.hr) layer(m, grip, function () {
      armIK(m, 'L', -1, o.hl[0], o.hl[1], o.hl[2], m.root.parent, -0.8, -0.1, -0.7); armIK(m, 'R', 1, o.hr[0], o.hr[1], o.hr[2], m.root.parent, 0.8, -0.1, -0.7); n.wristL.rotation.x = n.wristR.rotation.x = -1.15; });
    m.curlL = m.curlR = 0.05 + 0.3 * (1 - grip);
    if (up > 0.001) layer(m, up, function () { crouchOn(m, s, D, dt); });
  };
  POSE.cold = function (m, s, o, dt, t) {
    var n = m.N, D = dims(m), k = cl(o.k == null ? 1 : o.k, 0, 1), sw = Math.sin(t * 0.8); reset(m);
    n.pelvis.rotation.set(0.05, 0, 0.03 * sw); spineSet(n, 0.3 + 0.1 * k, 0, 0.03 * sw); n.neck.rotation.x = 0.12 + 0.1 * k; n.head.rotation.x = 0.1;
    // arms crossed hard over his chest, hands tucked under them
    armIK(m, 'L', -1, 0.11, D.shY - 0.2, 0.13, m.fig, -0.7, -0.7, -0.3); armIK(m, 'R', 1, -0.11, D.shY - 0.25, 0.15, m.fig, 0.7, -0.7, -0.3); m.curlL = m.curlR = 0.85;
    gait(m, s, { vx: o.vx || 0, vz: o.vz || 0, drop: 0.05, width: 0.075, lift: 0.04 }, dt);
  };
  POSE.winded = function (m, s, o, dt, t) {
    var n = m.N, D = dims(m), k = cl(o.k == null ? 1 : o.k, 0, 1), br = Math.sin(t * (4.5 + 5 * k)), fx = [-0.15, 0.15], fz = [0.03, -0.03], fy = [D.ankle, D.ankle]; reset(m);
    n.pelvis.rotation.set(0.42, 0, 0); n.pelvis.position.z = m.rest.pelvis.z - 0.1; n.pelvis.position.y += 0.008 * br;
    spineSet(n, 0.72 - 0.1 * br * k, 0, 0); n.neck.rotation.x = -0.25 - 0.08 * br * k; n.head.rotation.x = -0.1 + 0.12 * Math.max(0, -br) * k;
    pelvisFit(m, s, D, fx, fy, fz, 0.13, dt);
    legIK(m, 'L', -1, fx[0], fy[0], fz[0], m.fig, 0, -0.25); legIK(m, 'R', 1, fx[1], fy[1], fz[1], m.fig, 0, 0.25);
    // hands on his knees, elbows locked, taking his weight
    armIK(m, 'L', -1, -0.15, D.ankle + D.l2 * 0.98, 0.14, m.fig, -0.9, 0.2, -0.4); armIK(m, 'R', 1, 0.15, D.ankle + D.l2 * 0.98, 0.14, m.fig, 0.9, 0.2, -0.4);
    n.wristL.rotation.x = n.wristR.rotation.x = -0.7; m.curlL = m.curlR = 0.35;
  };
  // one hand to a spot on the deck (a wall, a rail, something floating), over the pose he already has. S 'L' | 'R',
  // p [x, y, z] in the deck's frame, w 0..1, wrist (bend back: palm flat on a wall is about -0.9)
  A.reach = function (m, S, p, w, wrist) {
    if (!m.N || !m.rest || !T || !(w > 0.001)) return; var n = m.N, sg = S === 'L' ? -1 : 1;
    layer(m, sm(w), function () { armIK(m, S, sg, p[0], p[1], p[2], m.root.parent, sg * 0.7, -0.6, -0.5); n['wrist' + S].rotation.set(wrist == null ? -0.9 : wrist, 0, 0); });
    if (w > 0.5) { if (S === 'L') m.curlL = 0.06; else m.curlR = 0.06; }
  };
  // how far the hand actually is from a spot on the deck (the playtest asks: did the reach get there?)
  A.handGap = function (m, S, p) { if (!m.N || !T) return 9; var w = m.N['wrist' + S]; w.updateWorldMatrix(true, false); bv1.setFromMatrixPosition(w.matrixWorld); m.root.parent.worldToLocal(bv1); return Math.hypot(bv1.x - p[0], bv1.y - p[1], bv1.z - p[2]); };
  // shivering: comes in bursts, the whole trunk, shoulders up round the ears. k 0..1; arms true when his hands are free
  A.shiver = function (m, k, t, arms) {
    if (!m.N || !m.rest || !(k > 0.01)) return; var n = m.N, b = 0.55 + 0.45 * Math.sin(t * 1.7 + seed(m) * 6), a = k * b * b;
    n.spine2.rotation.x += 0.05 * k + Math.sin(t * 71) * 0.016 * a; n.spine3.rotation.z += Math.sin(t * 63 + 1) * 0.02 * a; n.spine4.rotation.y += Math.sin(t * 67 + 2) * 0.02 * a;
    n.neck.rotation.x += 0.08 * k + Math.sin(t * 77) * 0.022 * a; n.head.rotation.y += Math.sin(t * 59) * 0.035 * a; n.head.rotation.x += 0.05 * k;
    n.clavicleL.rotation.z -= 0.1 * k; n.clavicleR.rotation.z += 0.1 * k;
    if (arms) { n.shoulderL.rotation.z += 0.1 * k + Math.sin(t * 65) * 0.02 * a; n.shoulderR.rotation.z -= 0.1 * k + Math.sin(t * 69) * 0.02 * a; n.elbowL.rotation.x -= 0.35 * k; n.elbowR.rotation.x -= 0.35 * k; }
  };
  // a heaving chest after a long dive, and the cough that comes with it. k 0..1 how bad, c 0..1 coughing now
  A.heave = function (m, k, t, c) {
    if (!m.N || !m.rest || !(k > 0.01 || c > 0.01)) return; var n = m.N, br = Math.sin(t * (4.5 + 5 * k)), j = Math.max(0, Math.sin(t * 9)) * (c || 0);
    n.spine1.rotation.x += 0.04 * br * k + 0.12 * j; n.spine3.rotation.x -= 0.07 * br * k - 0.14 * j; n.spine4.rotation.x -= 0.05 * br * k - 0.1 * j;
    n.neck.rotation.x -= 0.07 * Math.max(0, br) * k - 0.16 * j; n.head.rotation.x -= 0.06 * Math.max(0, br) * k - 0.12 * j;
    n.clavicleL.rotation.z -= 0.09 * Math.max(0, br) * k; n.clavicleR.rotation.z += 0.09 * Math.max(0, br) * k;
  };

  // ---------- (agent/crowdwater) other people in the water. Three poses for the ones who are not swimming on their own:
  // struggle: cannot keep their head up. Upright, head tipped back, arms out sideways pressing down on the water, hardly
  //   any kick. o: surf (water surface above the figure's origin, world units), k (0..1 how far gone), under (slipping below)
  // towed:    on their back, face up, feet trailing, pulled along by someone ahead of their head. o: surf, kick (0..1), grip
  // cling:    holding on round a swimmer's neck from behind (a child on a parent's back). o: surf, side (-1..1 head turn)
  POSE.struggle = function (m, s, o, dt, t) {
    var n = m.N, D = dims(m), sc = m.fig.scale.y || 1, surf = (o.surf == null ? 0.8 : o.surf) / sc, k = cl(o.k == null ? 1 : o.k, 0, 1), tt = t + seed(m) * 9;
    var un = s.un = ease(s.un || 0, o.under ? 1 : 0, dt * 1.6), a = tt * (6 + 2.5 * k), b = tt * 4.6;
    reset(m);
    n.pelvis.rotation.set(-0.1 - 0.12 * k + 0.07 * Math.sin(tt * 3.1), 0.14 * Math.sin(tt * 1.7), 0.09 * Math.sin(tt * 2.3));
    n.pelvis.position.y = surf - (D.neckY - m.rest.pelvis.y) + 0.02 - 0.03 * k * (0.5 + 0.5 * Math.sin(tt * 2.6));
    spineSet(n, -0.2 + 0.3 * un, 0, 0); n.neck.rotation.x = lerp(-0.42, 0.25, un); n.head.rotation.set(lerp(-0.5, 0.2, un), Math.sin(tt * 2.2) * 0.28 * (1 - un), 0);
    SD.forEach(function (sd) {
      var S = sd[0], sg = sd[1], up = Math.max(0, Math.sin(a + (sg > 0 ? 0 : 1.9))), bb = b + (sg > 0 ? 0 : Math.PI);
      // arms out to the sides slapping the surface; once under they drift up over the head
      n['shoulder' + S].rotation.set(lerp(-0.4 - 1.15 * up, -2.45 + 0.1 * Math.sin(tt * 1.3 + sg), un), 0, sg * lerp(1.05 + 0.2 * up, 0.4, un)); n['elbow' + S].rotation.x = lerp(-0.3 - 0.6 * (1 - up), -0.55, un); n['wrist' + S].rotation.x = lerp(0.45, -0.25, un);
      n['hip' + S].rotation.set(lerp(-0.3 + 0.22 * Math.sin(bb), 0.06, un), 0, sg * 0.14); n['knee' + S].rotation.x = lerp(0.65 + 0.3 * Math.cos(bb), 0.4, un); n['ankle' + S].rotation.x = 0.5;
    });
    m.curlL = m.curlR = 0.05; m.shout = 1 - un;
  };
  POSE.towed = function (m, s, o, dt, t) {
    var n = m.N, sc = m.fig.scale.y || 1, surf = (o.surf == null ? 0.8 : o.surf) / sc, tt = t + seed(m) * 9, kk = tt * (2 + 3 * cl(o.kick || 0, 0, 1));
    reset(m);
    n.pelvis.rotation.set(-1.3 + 0.05 * Math.sin(tt * 1.9), 0.07 * Math.sin(tt * 1.3), 0); n.pelvis.position.y = surf - 0.13 + 0.015 * Math.sin(tt * 2.3);
    spineSet(n, 0.16, 0, 0); n.neck.rotation.x = 0.28; n.head.rotation.set(0.22, Math.sin(tt * 0.8) * 0.18, 0);
    SD.forEach(function (sd) {
      var S = sd[0], sg = sd[1], lb = kk + (sg > 0 ? 0 : Math.PI), gr = !!o.grip && sg > 0;
      n['shoulder' + S].rotation.set(gr ? -2.95 : 0.2 + 0.1 * Math.sin(tt * 2 + sg), 0, sg * (gr ? 0.12 : 0.6 + 0.15 * Math.sin(tt * 1.7 + sg))); n['elbow' + S].rotation.x = gr ? -0.35 : -0.25;
      n['hip' + S].rotation.set(0.08 + 0.12 * Math.sin(lb), 0, sg * 0.1); n['knee' + S].rotation.x = 0.18 + 0.2 * Math.max(0, Math.cos(lb)); n['ankle' + S].rotation.x = 0.6;
    });
    m.curlL = 0.2; m.curlR = o.grip ? 0.9 : 0.2;
  };
  POSE.cling = function (m, s, o, dt, t) {
    var n = m.N, D = dims(m), sc = m.fig.scale.y || 1, surf = (o.surf == null ? 0.6 : o.surf) / sc, tt = t + seed(m) * 9;
    reset(m);
    n.pelvis.rotation.set(0.62 + 0.05 * Math.sin(tt * 2.1), 0, 0.05 * Math.sin(tt * 1.6)); n.pelvis.position.y = surf - (D.neckY - m.rest.pelvis.y) * 0.8 + 0.015 * Math.sin(tt * 2.3);
    spineSet(n, -0.22, 0, 0); n.neck.rotation.x = -0.35; n.head.rotation.set(-0.3, (o.side || 0) * 0.5, 0);
    SD.forEach(function (sd) {
      var S = sd[0], sg = sd[1], lb = tt * 3.1 + (sg > 0 ? 0 : Math.PI);
      n['shoulder' + S].rotation.set(-1.95, 0, -sg * 0.12); n['elbow' + S].rotation.x = -0.65;
      n['hip' + S].rotation.set(0.1 + 0.2 * Math.sin(lb), 0, sg * 0.1); n['knee' + S].rotation.x = 0.3 + 0.25 * Math.max(0, Math.cos(lb)); n['ankle' + S].rotation.x = 0.6;
    });
    m.curlL = m.curlR = 0.9;
  };

  // ---------- (agent/seashots) heave: on both knees at a boat's side, leaning out and down to take hold of someone in the
  // water, then rocking back and hauling. o: k (0 leaning out .. 1 rocked back, arms drawn in), reach (0..1 how far out
  // they lean before the pull), grip (0..1), hl, hr (what the hands hold, points in o.space or the figure's parent)
  POSE.heave = function (m, s, o, dt, t) {
    var n = m.N, D = dims(m), k = sm(cl(o.k || 0, 0, 1)), r = cl(o.reach == null ? 1 : o.reach, 0, 1), g = cl(o.grip || 0, 0, 1), lean = lerp(lerp(0.2, 1.0, sm(r)), -0.18, k), eff = Math.sin(t * 9) * 0.025 * g * (1 - k);
    reset(m);
    n.pelvis.position.y = m.rest.pelvis.y - D.l2 - D.ankle + 0.06; n.pelvis.rotation.set(lean * 0.5 + eff, 0, 0); spineSet(n, lean * 0.55, 0, 0); n.neck.rotation.x = -0.3 * lean; n.head.rotation.x = 0.25 - 0.35 * lean;
    SD.forEach(function (sd) { var S = sd[0], sg = sd[1];
      n['hip' + S].rotation.set(-lean * 0.5 + 0.05, 0, sg * 0.16); n['knee' + S].rotation.x = 1.7; n['ankle' + S].rotation.x = 0.9;
      n['shoulder' + S].rotation.set(lerp(-0.2 - 1.1 * r, -0.5, k), 0, sg * 0.18); n['elbow' + S].rotation.x = lerp(-0.25, -1.3, k); });
    if (g > 0.01 && o.hl && o.hr) layer(m, g, function () { var sp = o.space || m.root.parent;
      armIK(m, 'L', -1, o.hl[0], o.hl[1], o.hl[2], sp, -0.7, -0.3, -0.6); armIK(m, 'R', 1, o.hr[0], o.hr[1], o.hr[2], sp, 0.7, -0.3, -0.6); });
    m.curlL = m.curlR = 0.15 + 0.75 * g;
  };

  /* ---------- (agent/touch) hands on other people ----------
     NH_ANIM.touch(m, S, wp, w, wrist, pole)  one hand to a point in the WORLD (a point on someone else's skeleton),
                                              over the pose he already has. w 0..1; wrist [x, y, z]; pole [x, y, z] in
                                              the figure's own frame (where the elbow goes)
     NH_ANIM.jointW(m, name, out)             where a joint is in the world        NH_ANIM.touchGap(m, S, wp)  metres
     NH_ANIM.armLen(m)                        shoulder to wrist, in the world
     NH_ANIM.keep(m, buf) / giveBack(m, buf)  remember the whole pose / put it back (a layer that leaves no trace)
     NH_ANIM.over(m, w, fn)                   pose inside fn, mixed over what was there by w
     NH_ANIM.relax(m, k, legs)                every joint (or only the legs) toward the rest pose by k
     NH_ANIM.kneel(m, k)                      down on the right knee, left foot flat in front
     NH_ANIM.rise(m, u)                       from sitting on the deck (0) to standing (1): feet drawn in and planted,
                                              weight over them, the hips come up without a break                       */
  var WSP = T ? { matrixWorld: new T.Matrix4() } : null, tw1 = T ? new T.Vector3() : null, tqI = T ? new T.Quaternion() : null;
  A.jointW = function (m, name, out) { var j = m.N[name]; j.updateWorldMatrix(true, false); return out.setFromMatrixPosition(j.matrixWorld); };
  A.touch = function (m, S, wp, w, wrist, pole) {
    if (!m.N || !m.rest || !T || !(w > 0.001)) return; var n = m.N, sg = S === 'L' ? -1 : 1;
    layer(m, sm(w), function () { armIK(m, S, sg, wp.x, wp.y, wp.z, WSP, pole ? pole[0] : sg * 0.7, pole ? pole[1] : -0.6, pole ? pole[2] : -0.5); if (wrist) n['wrist' + S].rotation.set(wrist[0], wrist[1], wrist[2]); else n['wrist' + S].rotation.set(0, 0, 0); });
  };
  A.touchGap = function (m, S, wp) { if (!m.N || !T) return 9; return A.jointW(m, 'wrist' + S, tw1).distanceTo(wp); };
  A.armLen = function (m) { if (!m.rest) return 0.5; var D = dims(m); m.fig.getWorldScale(tw1); return D.arm * tw1.y; };
  A.keep = function (m, b) { b = b || buf(); cap(m, b); return b; };
  A.giveBack = function (m, b) { var n = m.N; for (var i = 0; i < BODY.length; i++) n[BODY[i]].quaternion.copy(b.q[i]); n.pelvis.position.copy(b.p); };
  A.over = function (m, w, fn) { if (!m.N || !m.rest || !T) return; layer(m, w, fn); };
  A.relax = function (m, k, legs) {
    if (!m.N || !m.rest || !(k > 0.001)) return; var n = m.N; k = cl(k, 0, 1);
    for (var i = 0; i < BODY.length; i++) { if (legs && !/^(hip|knee|ankle|foot)/.test(BODY[i])) continue; n[BODY[i]].quaternion.slerp(tqI, k); }
    if (!legs) n.pelvis.position.lerp(m.rest.pelvis, k);
  };
  A.kneel = function (m, k, lean) {
    if (!m.N || !m.rest || !T || !(k > 0.001)) return; var n = m.N, D = dims(m);
    layer(m, sm(k), function () {
      n.pelvis.rotation.set(0.06, 0, 0); n.pelvis.position.set(m.rest.pelvis.x, m.rest.pelvis.y - (D.hipY - (D.l1 + 0.075)), m.rest.pelvis.z + 0.02);
      spineSet(n, lean == null ? 0.16 : lean, 0, 0);
      legIK(m, 'L', -1, -D.hipX - 0.035, D.ankle, 0.36, m.fig, 0, -0.1, -0.15, 0.35, 1); // this foot flat on the deck, out in front
      legIK(m, 'R', 1, D.hipX + 0.01, D.ankle * 0.55 + 0.03, -D.l2 * 0.96, m.fig, 1.25, 0.05, 0.05, -0.75, 1); // this knee on the deck, the shin laid back along it
    });
  };
  A.rise = function (m, u) {
    if (!m.N || !m.rest || !T) return; var n = m.N, D = dims(m); u = cl(u, 0, 1);
    var draw = sm(u / 0.32), up = 0.1 * draw + 0.9 * sm((u - 0.22) / 0.78), over = Math.sin(Math.PI * sm(cl((u - 0.05) / 0.95, 0, 1))), last = sm((u - 0.78) / 0.22);
    var hipH = lerp(0.115, D.hipY - 0.012, up), fzL = lerp(lerp(0.62, 0.27, draw), 0.03, last), fzR = lerp(lerp(0.44, 0.2, draw), -0.02, last);
    reset(m);
    n.pelvis.position.y = m.rest.pelvis.y - (D.hipY - hipH); n.pelvis.position.z = m.rest.pelvis.z + 0.17 * over * (1 - last); n.pelvis.rotation.set(-0.12 * (1 - draw) + 0.38 * over, 0, 0);
    spineSet(n, 0.42 * (1 - up) + 0.5 * over, 0, 0); n.neck.rotation.x = -0.25 * over - 0.1 * (1 - up); n.head.rotation.x = 0.3 * (1 - draw) - 0.25 * over;
    legIK(m, 'L', -1, -D.hipX - 0.02, D.ankle, fzL, m.fig, 0, -0.12, -0.2, 0.7, 1); legIK(m, 'R', 1, D.hipX + 0.02, D.ankle, fzR, m.fig, 0, 0.12, 0.2, 0.7, 1);
    n.shoulderL.rotation.set(-0.5 * (1 - up), 0, -0.12); n.shoulderR.rotation.set(-0.5 * (1 - up), 0, 0.12); n.elbowL.rotation.x = n.elbowR.rotation.x = -0.5 * (1 - up) - 0.1;
  };

  /* ---------- (agent/lift) hands on things: lifting a piece off someone, the one under it, carrying, the axe ----------
     heft     both hands under the edge of something heavy, legs driving it up. o: hl, hr ([x, y, z] on the deck: where each
              hand holds), hy (how high the hands are above his own floor, world units), grip 0..1 (hands on it), strain 0..1,
              dip 0..1 (a short drop before a heave: the count), yaw (stance turned, radians)
     pinned   sat on the deck with the legs out under it. o: bz, bh (the piece over the shins: how far ahead, how high its
              top), push 0..1 (bent forward, hands shoving at it), pain 0..1, out 0..1 (drawing the legs clear), sit 0..1
     tote     one thing in one hand at his side (a suitcase by its handle). o: vx, vz, side (+1 right), sway
     setdown  both hands lowering a thing to the deck and letting go. o: k 0..1, hw, pz, py, hy, hz
     windup   the draw back before a two-handed throw. o: k 0..1, hw, hy, hz
     chop     a two-handed axe stroke: up over the right shoulder, down into the thing, the jar of the hit. o: k 0..1, hit (k of the strike), low (0..1 striking at something on the deck)
     barge    a shoulder into a door: back, drive, the jar. o: ph (0..1 one barge), side (+1 right shoulder), k (effort)
     wheel    hand over hand on a wheel in front of him. o: c ([x, y, z] its hub on the deck), r, ax ([x, z] the wall's normal toward him), a (how far it has turned, radians), k   */
  POSE.heft = function (m, s, o, dt, t) {
    var n = m.N, D = dims(m), sc = m.fig.scale.y || 1, g = cl(o.grip == null ? 1 : o.grip, 0, 1), st = cl(o.strain || 0, 0, 1), tt = t + seed(m) * 7;
    // how low he has to get: his shoulders come down to an arm's length above his hands, and sit over them
    var arm = D.arm * 0.8, trunk = D.shY - D.hipY, hy = cl((o.hy == null ? 0.2 : o.hy) / sc, 0.04, D.shY - arm + 0.1), hz = cl((o.hz == null ? 0.3 : o.hz) / sc, 0.15, 0.5), gk = 0.3 + 0.7 * g, dip = cl(o.dip || 0, 0, 1);
    var low = sm(cl((D.shY - arm - hy) / (D.shY * 0.48), 0, 1)) * gk, lean = 0.16 + 0.9 * low, top = 1 - low;
    var sh = Math.sin(tt * 33) * 0.014 * st, br = Math.sin(tt * (3.2 + 4 * st)) * (0.012 + 0.03 * st);
    var drop = cl(D.hipY - (hy + arm - trunk * Math.cos(lean)), 0, 0.68 * D.hipY) * gk, back = cl(Math.sin(lean) * trunk - hz + 0.05, 0, 0.3);
    reset(m);
    // hips back and down, a long flat back; as it comes up the hips drive through and he leans back against the weight
    n.pelvis.rotation.set(lean * 0.55 - 0.1 * top * st, 0, sh); n.pelvis.position.z = m.rest.pelvis.z - back - 0.03 * top * st;
    spineSet(n, lean * 0.45 - 0.1 * top * st + br, 0, sh * 0.6); n.neck.rotation.x = -0.25 * low - 0.12 * st; n.head.rotation.x = 0.3 * low * (1 - st) - 0.22 * st * low;
    n.clavicleL.rotation.z = 0.12 * st; n.clavicleR.rotation.z = -0.12 * st; // shoulders dragged down by it
    var fx = [-0.19, 0.19], fz = [0.07, -0.05], fy = [D.ankle, D.ankle];
    pelvisFit(m, s, D, fx, fy, fz, drop + 0.06 * dip + 0.02 * st * Math.abs(Math.sin(tt * 2.1)), dt);
    legIK(m, 'L', -1, fx[0], fy[0], fz[0], m.fig, 0, -0.38, -0.5, 0, 1); legIK(m, 'R', 1, fx[1], fy[1], fz[1], m.fig, 0.12 * low, 0.38, 0.5, 0, 1);
    SD.forEach(function (sd) { var S = sd[0], sg = sd[1]; n['shoulder' + S].rotation.set(-0.35 - 0.3 * low, 0, sg * 0.1); n['elbow' + S].rotation.x = -0.25; });
    if (g > 0.01 && o.hl && o.hr) layer(m, sm(g), function () { var sp = o.space || m.root.parent;
      armIK(m, 'L', -1, o.hl[0], o.hl[1], o.hl[2], sp, -0.9, -0.5, -0.5); armIK(m, 'R', 1, o.hr[0], o.hr[1], o.hr[2], sp, 0.9, -0.5, -0.5); n.wristL.rotation.set(0.55, 0, 0.3); n.wristR.rotation.set(0.55, 0, -0.3); });
    m.curlL = m.curlR = 0.25 + 0.7 * g; m.shout = Math.max(m.shout || 0, st > 0.75 ? 0.5 : 0);
  };
  POSE.pinned = function (m, s, o, dt, t) {
    var n = m.N, D = dims(m), sc = m.fig.scale.y || 1, tt = t + seed(m) * 9, out = cl(o.out || 0, 0, 1), sit = sm(cl(o.sit || 0, 0, 1)), push = sm(cl(o.push || 0, 0, 1)) * (1 - sm(out * 2)), pain = cl(o.pain == null ? 0.5 : o.pain, 0, 1);
    var bz = (o.bz == null ? 0.6 : o.bz) / sc, bh = (o.bh == null ? 0.3 : o.bh) / sc, k1 = sm(out / 0.65), k2 = sm((out - 0.3) / 0.7);
    var wr = Math.sin(tt * 2.3) * 0.07 * pain * (1 - sit), tr = Math.sin(tt * 29) * 0.012 * push, lean = lerp(lerp(-0.5 - 0.08 * Math.sin(tt * 1.1) * pain, 0.62, push), 0.32, sm(out));
    reset(m);
    n.pelvis.position.y = m.rest.pelvis.y - (D.hipY - 0.1); n.pelvis.rotation.set(-0.22 + lean * 0.3 + tr, wr, wr * 0.6);
    spineSet(n, lean * 0.8 + 0.12, wr * 1.6, -wr); n.neck.rotation.x = lerp(-0.3 * pain, 0.15, Math.max(push, sit)); n.head.rotation.set(lerp(-0.25 * pain, 0.25, Math.max(push, sit)), wr * 2, 0);
    // legs out flat, toes up; coming out, one knee draws up, then the other
    legIK(m, 'L', -1, -0.11, lerp(0.06, D.ankle, k1), lerp(D.leg * 0.97, 0.4, k1), m.fig, lerp(-1.25, 0, k1), -0.1, -0.1, 1, 0.25);
    legIK(m, 'R', 1, 0.11, lerp(0.06, D.ankle, k2), lerp(D.leg * 0.965, 0.47, k2) + 0.015 * Math.sin(tt * 6) * pain * (1 - k2), m.fig, lerp(-1.25, 0, k2), 0.1, 0.1, 1, 0.25);
    // propped on the hands behind; one hand, then both, shoving at the thing; hands driving him backward as he comes out
    var bob = Math.sin(out * Math.PI * 3) * 0.05 * (1 - sit);
    armIK(m, 'L', -1, -0.3, 0.03 + Math.max(0, bob), -0.4, m.fig, -0.6, 0.2, -1); armIK(m, 'R', 1, 0.3, 0.03 + Math.max(0, -bob), -0.42, m.fig, 0.6, 0.2, -1); n.wristL.rotation.x = n.wristR.rotation.x = -1.2;
    var pl = push, pr = cl(push * 1.5 - 0.5, 0, 1), kick = 0.02 * Math.max(0, Math.sin(tt * 7)) * push;
    if (pl > 0.01) layer(m, pl, function () { armIK(m, 'L', -1, -0.17, bh + 0.02, bz - 0.14 + kick, m.fig, -0.9, -0.3, -0.5); n.wristL.rotation.x = -1.0; });
    if (pr > 0.01) layer(m, pr, function () { armIK(m, 'R', 1, 0.15, bh + 0.02, bz - 0.15 - kick, m.fig, 0.9, -0.3, -0.5); n.wristR.rotation.x = -1.0; });
    // clear of it: a hand goes to the shin that was under it
    if (sit > 0.01) layer(m, sit, function () { armIK(m, 'R', 1, 0.13, D.ankle + D.l2 * 0.55, 0.42, m.fig, 0.9, -0.2, -0.4); n.wristR.rotation.x = -0.3; n.head.rotation.x = 0.4; });
    m.curlL = 0.1; m.curlR = 0.1 + 0.6 * sit; m.shout = Math.max(m.shout || 0, pain > 0.8 && sit < 0.2 ? 0.7 * (0.5 + 0.5 * Math.sin(tt * 1.7)) : 0);
  };
  POSE.tote = function (m, s, o, dt, t) {
    var n = m.N, sp = Math.hypot(o.vx || 0, o.vz || 0), mvk = cl(sp / 1.2, 0, 1), a = TAU * (s.gph || 0), sa = Math.sin(a), ca = Math.cos(a), sd = o.side == null ? 1 : o.side, S = sd > 0 ? 'R' : 'L', O = sd > 0 ? 'L' : 'R';
    reset(m);
    // the weight hangs off one shoulder: that shoulder drops, the trunk leans away, the free arm rides out for balance
    n.pelvis.rotation.set(0.03, 0.05 * ca * mvk, -sd * 0.05 + 0.03 * sa * mvk); spineSet(n, 0.04, 0, -sd * 0.16); n.neck.rotation.z = sd * 0.1; n.head.rotation.z = sd * 0.06;
    n['clavicle' + S].rotation.z = -sd * 0.14; n['shoulder' + S].rotation.set(0.04 + 0.05 * ca * mvk, 0, sd * 0.07); n['elbow' + S].rotation.x = -0.06; n['wrist' + S].rotation.set(0, 0, 0);
    n['shoulder' + O].rotation.set(-0.1 + 0.35 * (sd > 0 ? -ca : ca) * mvk, 0, -sd * 0.5); n['elbow' + O].rotation.x = -0.6;
    if (sd > 0) { m.curlR = 1; m.curlL = 0.3; } else { m.curlL = 1; m.curlR = 0.3; }
    gait(m, s, { vx: o.vx, vz: o.vz, lift: 0.06, width: 0.1, drop: 0.035, duty: 0.63, strideK: 0.9, sway: 0.03 }, dt);
  };
  POSE.setdown = function (m, s, o, dt, t) {
    var n = m.N, D = dims(m), sc = m.fig.scale.y || 1, k = cl(o.k || 0, 0, 1), down = sm(k / 0.55) * (1 - sm((k - 0.68) / 0.32)), at = sm(k / 0.55), rel = sm((k - 0.6) / 0.25);
    reset(m);
    n.pelvis.rotation.set(0.5 * down, 0, 0); n.pelvis.position.z = m.rest.pelvis.z - 0.1 * down; spineSet(n, 0.55 * down, 0, 0); n.neck.rotation.x = -0.2 * down; n.head.rotation.x = 0.25 * down;
    var hw = (o.hw || 0.19) / sc, x = 0, y = lerp((o.hy || 0.56) / sc, Math.max(0.1, (o.py || 0.2) / sc), at), z = lerp((o.hz || 0.36) / sc, cl((o.pz || 0.55) / sc, 0.25, 0.62), at);
    SD.forEach(function (sd) { n['shoulder' + sd[0]].rotation.set(-0.15, 0, sd[1] * 0.12); n['elbow' + sd[0]].rotation.x = -0.3; });
    if (rel < 0.999) layer(m, 1 - rel, function () { armIK(m, 'L', -1, x - hw, y, z, m.fig, -0.8, -0.3, -0.6); armIK(m, 'R', 1, x + hw, y, z, m.fig, 0.8, -0.3, -0.6); n.wristL.rotation.z = -0.5; n.wristR.rotation.z = 0.5; });
    m.curlL = m.curlR = 0.55 * (1 - rel) + 0.15;
    var fx = [-0.12, 0.1], fz = [0.1 * down, -0.12 * down], fy = [D.ankle, D.ankle]; pelvisFit(m, s, D, fx, fy, fz, 0.3 * down, dt);
    legIK(m, 'L', -1, fx[0], fy[0], fz[0], m.fig, 0); legIK(m, 'R', 1, fx[1], fy[1], fz[1], m.fig, 0.25 * down);
  };
  POSE.windup = function (m, s, o, dt, t) {
    var n = m.N, D = dims(m), sc = m.fig.scale.y || 1, k = sm(cl(o.k || 0, 0, 1)), hw = (o.hw || 0.19) / sc, hy = (o.hy || 0.56) / sc, hz = (o.hz || 0.36) / sc;
    reset(m);
    // weight back onto the right foot, the thing drawn in and up to the chest, the trunk coiled
    n.pelvis.rotation.set(-0.12 * k, 0.22 * k, 0); n.pelvis.position.z = m.rest.pelvis.z - 0.09 * k; spineSet(n, -0.2 * k, 0.25 * k, 0); n.head.rotation.set(0.05, -0.3 * k, 0);
    armIK(m, 'L', -1, -hw + 0.05 * k, hy + 0.3 * k, hz - 0.13 * k, m.fig, -0.9, -0.5, -0.3); armIK(m, 'R', 1, hw + 0.05 * k, hy + 0.3 * k, hz - 0.13 * k, m.fig, 0.9, -0.5, -0.3); n.wristL.rotation.z = -0.5; n.wristR.rotation.z = 0.5; m.curlL = m.curlR = 0.6;
    var fx = [-0.1, 0.11], fz = [0.1 * k, -0.16 * k], fy = [D.ankle + 0.02 * k, D.ankle]; pelvisFit(m, s, D, fx, fy, fz, 0.07 * k, dt);
    legIK(m, 'L', -1, fx[0], fy[0], fz[0], m.fig, -0.1 * k); legIK(m, 'R', 1, fx[1], fy[1], fz[1], m.fig, 0, 0.35);
  };
  var CHOP_K = [[0, -0.9, -0.9, 0.0, 0.05, 0, 0.1], [0.42, -2.75, -1.75, 0.42, -0.28, 0, 1.1], [0.5, -2.8, -1.7, 0.4, -0.3, 0, 1.15], [0.8, -1.9, -0.9, 0, 0.1, 0.6, 1.0], [1, -1.2, -0.3, -0.3, 0.42, 1, 0.95]]; // u: shoulder, elbow, twist, lean, step, wrist (cocked back over the shoulder)
  POSE.chop = function (m, s, o, dt, t) {
    var n = m.N, D = dims(m), k = cl(o.k || 0, 0, 1), hit = o.hit || 0.69, low = cl(o.low || 0, 0, 1), u = k < hit ? k / hit : 1, v = kf(CHOP_K, u < 0.5 ? u : 0.5 + 0.5 * Math.pow((u - 0.5) / 0.5, 2.2)), aft = k < hit ? 0 : (k - hit) / (1 - hit);
    var jar = aft > 0 ? Math.exp(-aft * 7) * Math.sin(aft * 34) * 0.06 : 0, rec = sm((aft - 0.35) / 0.65), shx = v[0], elx = v[1], tw = v[2], ln = v[3], stp = v[4], wrx = v[5];
    if (aft > 0) { shx = lerp(shx, -0.75, rec); elx = lerp(elx, -0.7, rec); tw = lerp(tw, 0, rec); ln = lerp(ln, 0.08, rec); stp = 1 - rec; }
    reset(m);
    n.pelvis.rotation.set(ln * 0.45 + 0.25 * low * stp, tw * 0.5, 0); n.pelvis.position.z = m.rest.pelvis.z + 0.07 * stp - 0.05 * (1 - stp) * (u > 0.1 && aft === 0 ? 1 : 0);
    spineSet(n, ln + 0.4 * low * stp + jar, tw, 0); n.neck.rotation.set(-ln * 0.5, -tw * 0.5, 0); n.head.rotation.set(0.1 + 0.2 * low, -tw * 0.4, 0);
    n.shoulderR.rotation.set(shx + 0.45 * low * stp + jar, 0, 0.12 - 0.3 * tw); n.elbowR.rotation.x = elx; n.wristR.rotation.set(wrx * (1 - rec) + 0.3 * rec, 0, 0);
    n.shoulderL.rotation.set(shx + 0.08 + 0.45 * low * stp + jar, 0, -0.5 - 0.25 * tw); n.elbowL.rotation.x = elx - 0.25;
    // the left hand on the haft below the right
    if (o.haft && T) { n.handR.updateWorldMatrix(true, false); bv5.set(o.haft[0], o.haft[1], o.haft[2]); n.handR.localToWorld(bv5); m.fig.worldToLocal(bv5); var hx = bv5.x, hy = bv5.y, hz = bv5.z; armIK(m, 'L', -1, hx, hy, hz, m.fig, -0.6, -0.7, -0.4); }
    m.curlL = m.curlR = 1;
    var fx = [-0.1 - 0.02 * stp, 0.13], fz = [0.26 * stp, -0.16 * stp - 0.04], fy = [D.ankle + 0.05 * Math.sin(Math.PI * cl((u - 0.5) / 0.4, 0, 1)) * (aft > 0 ? 0 : 1), D.ankle]; pelvisFit(m, s, D, fx, fy, fz, 0.05 + 0.07 * stp + 0.16 * low * stp, dt);
    legIK(m, 'L', -1, fx[0], fy[0], fz[0], m.fig, 0); legIK(m, 'R', 1, fx[1], fy[1], fz[1], m.fig, 0.3 * stp, 0.35);
  };
  POSE.barge = function (m, s, o, dt, t) {
    var n = m.N, D = dims(m), ph = frac(o.ph || 0), sd = o.side == null ? 1 : o.side, k = cl(o.k == null ? 1 : o.k, 0, 1);
    // back onto the rear foot, drive, the jar of the hit, hold against it
    var back = sm(ph / 0.3) * (1 - sm((ph - 0.3) / 0.14)), inn = sm((ph - 0.32) / 0.12) * (1 - 0.45 * sm((ph - 0.62) / 0.38)), jar = ph > 0.44 ? Math.exp(-(ph - 0.44) * 16) * Math.sin((ph - 0.44) * 60) * 0.05 : 0;
    reset(m);
    n.pelvis.rotation.set(0.1 + 0.25 * inn * k - 0.08 * back, -sd * (0.55 + 0.2 * inn) * k, sd * 0.12 * inn * k); n.pelvis.position.z = m.rest.pelvis.z + (0.16 * inn - 0.12 * back) * k;
    spineSet(n, 0.18 + 0.22 * inn * k + jar, -sd * 0.3 * k, sd * (0.2 * inn + jar) * k); n.neck.rotation.set(0.15, sd * 0.5 * k, 0); n.head.rotation.set(0.15 * inn, sd * 0.35 * k, -sd * 0.15 * inn);
    var S = sd > 0 ? 'R' : 'L', O = sd > 0 ? 'L' : 'R';
    n['shoulder' + S].rotation.set(-0.25, 0, sd * 0.05); n['elbow' + S].rotation.x = -1.9; n['clavicle' + S].rotation.z = sd * 0.2 * inn; // the arm folded across, the shoulder leading
    n['shoulder' + O].rotation.set(-1.15 - 0.2 * inn, 0, sd * 0.35); n['elbow' + O].rotation.x = -1.0 + 0.5 * inn; n['wrist' + O].rotation.x = -0.9; // the other hand flat on the door
    m.curlL = m.curlR = 0.6; if (sd > 0) m.curlL = 0.1; else m.curlR = 0.1;
    var fx = [-0.14, 0.14], fz = [(sd > 0 ? -0.2 : 0.2) + 0.1 * inn * sd * -1, (sd > 0 ? 0.22 : -0.22) + 0.06 * inn], fy = [D.ankle, D.ankle]; fz[0] -= 0.06 * back; fz[1] -= 0.06 * back;
    pelvisFit(m, s, D, fx, fy, fz, 0.1 + 0.06 * inn, dt); legIK(m, 'L', -1, fx[0], fy[0], fz[0], m.fig, sd > 0 ? 0.35 * inn : 0, -0.3); legIK(m, 'R', 1, fx[1], fy[1], fz[1], m.fig, sd > 0 ? 0 : 0.35 * inn, 0.3);
  };
  POSE.wheel = function (m, s, o, dt, t) {
    var n = m.N, D = dims(m), k = cl(o.k == null ? 1 : o.k, 0, 1), a = o.a || 0, r = o.r || 0.2, c = o.c, ax = o.ax || [0, 1], px = -ax[1], pz = ax[0], st = Math.sin(t * 31) * 0.01 * k;
    // each hand rides the rim through half a turn, lets go, and comes back over the top for the next spoke
    var c1 = a / Math.PI, c2 = c1 + 0.5, heave = Math.sin(TAU * c1);
    reset(m);
    n.pelvis.rotation.set(0.16 + 0.05 * Math.abs(heave), 0.1 * heave * k, st); n.pelvis.position.z = m.rest.pelvis.z - 0.08; spineSet(n, 0.24 + 0.08 * Math.abs(heave) * k, 0.22 * heave * k, 0.12 * heave * k); n.neck.rotation.x = -0.15; n.head.rotation.x = 0.05;
    var fx = [-0.2, 0.2], fz = [0.1, -0.12], fy = [D.ankle, D.ankle]; pelvisFit(m, s, D, fx, fy, fz, 0.1 + 0.03 * Math.abs(heave), dt);
    legIK(m, 'L', -1, fx[0], fy[0], fz[0], m.fig, 0, -0.3); legIK(m, 'R', 1, fx[1], fy[1], fz[1], m.fig, 0.2, 0.3);
    [['L', -1, c1], ['R', 1, c2]].forEach(function (h) { var S = h[0], sg = h[1], f = frac(h[2]), on = f < 0.62, u = on ? f / 0.62 : (f - 0.62) / 0.38, ang = on ? lerp(-1.25, 1.25, u) : lerp(1.25, -1.25 + TAU * 0, sm(u)), lift = on ? 0 : Math.sin(Math.PI * u) * 0.09, rr = r + (on ? 0 : -0.02);
      // angle 0 is the top of the rim; the wheel turns clockwise as he sees it
      var sx = Math.sin(ang) * rr * sg * (sg > 0 ? 1 : -1), sy = Math.cos(ang) * rr; if (!on) sy = Math.abs(sy) * 0.6 + 0.4 * rr * Math.sin(Math.PI * u);
      if (c) armIK(m, S, sg, c[0] + px * sx + ax[0] * (0.03 + lift), c[1] + sy, c[2] + pz * sx + ax[1] * (0.03 + lift), o.space || m.root.parent, sg * 0.8, -0.6, -0.4);
      else { n['shoulder' + S].rotation.set(-1.3 + sy, 0, sg * 0.3); n['elbow' + S].rotation.x = -0.95; }
      n['wrist' + S].rotation.x = -0.5; if (S === 'L') m.curlL = on ? 0.95 : 0.3; else m.curlR = on ? 0.95 : 0.3; });
  };

  A.act = function (m, kind, o, dt, t) { if (!m.N || !m.rest || !POSE[kind]) return false; var s = (m._as || (m._as = {})); POSE[kind](m, s[kind] || (s[kind] = {}), o || {}, dt || 1 / 60, t || 0); return true; };
  A.actMix = function (m, kind, o, w, dt, t) { if (!m.N || !m.rest || !POSE[kind]) return; var s = (m._as || (m._as = {})); layer(m, w, function () { POSE[kind](m, s[kind] || (s[kind] = {}), o || {}, dt || 1 / 60, t || 0); }); };
  var BB = null;
  A.body = function (m, req, dt, t) {
    if (!m.N || !m.rest || !T) return 0; var bd = m._bd || (m._bd = { cur: null, prev: null });
    dt = Math.max(1e-3, Math.min(0.05, dt || 1 / 60)); if (req && !POSE[req.kind]) req = null;
    var ck = bd.cur ? bd.cur.kind : null, rk = req ? req.kind : null;
    if (ck !== rk) { if (bd.cur && bd.cur.w > 0.02) { bd.prev = bd.cur; } bd.cur = req ? { kind: rk, w: 0, s: {}, o: req } : null; }
    if (bd.cur) { bd.cur.o = req; bd.cur.w = Math.min(1, bd.cur.w + dt * (req.rateIn || 6)); if (bd.cur.w >= 1) bd.prev = null; }
    else if (bd.prev) { bd.prev.w -= dt * (bd.prev.o.rateOut || 5); if (bd.prev.w <= 0) bd.prev = null; }
    if (!bd.cur && !bd.prev) return 0;
    BB = BB || buf(); var w = 0;
    if (bd.prev) { var P = bd.prev; cap(m, BB); POSE[P.kind](m, P.s, P.o, dt, t); mix(m, BB, sm(P.w)); w = P.w; }
    if (bd.cur) { var C = bd.cur; cap(m, BB); POSE[C.kind](m, C.s, C.o, dt, t); mix(m, BB, sm(C.w)); w = Math.max(w, C.w); }
    return w;
  };
  A.bodyKind = function (m) { var bd = m._bd; return bd && bd.cur ? bd.cur.kind : null; };
  A.bodyState = function (m) { var bd = m._bd; return bd && bd.cur ? bd.cur.s : null; };
  // any NaN in the rig? (the playtest asks)
  A.bodyOK = function (m) { if (!m.N) return true; for (var i = 0; i < BODY.length; i++) { var j = m.N[BODY[i]], q = j.quaternion; if (!(isFinite(q.x) && isFinite(q.y) && isFinite(q.z) && isFinite(q.w) && isFinite(j.position.x) && isFinite(j.position.y) && isFinite(j.position.z))) return BODY[i]; } return true; };
  A.ACTIONS = Object.keys(POSE);

  root.NH_ANIM = A;
})(typeof window !== 'undefined' ? window : this);

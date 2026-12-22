/*
  New Horizon joint rig, ported from Will's Greybox skeleton (Game repo, greybox/greybox.js, branch
  claude/character-skeleton-joints-wxvufu). Same joint names, hierarchy and conventions:
    pelvis > spine1-4 > neck > head (+ headTop end point)
    each side: clavicle > scapula > shoulder > elbow > forearm (twist) > wrist > hand > 5 fingers of 3 joints
               pelvisSide > hip > knee > ankle > foot (ball) > 5 toes of 2 joints, heel end point
  Rest pose stands facing +Z. Side sign s = sign of x (L is the -x side here, so formulas use s, never names).
  What it adds to the characters: the full chain (so a spine curls and shoulders shrug), the shoulder rhythm
  (blade and collar bone share the lift), finger curl, and the Greybox ragdoll (point masses held at bone length,
  braced across chest and hips, aiming every bone at its particle).
*/
(function (root) {
  var T = root.THREE;
  var FINGERS = [['index', 0.024, 1], ['middle', 0.008, 1.08], ['ring', -0.008, 1], ['pinky', -0.024, 0.8]];
  var SIDES = [['L', -1], ['R', 1]];
  function v(x, y, z) { return new T.Vector3(x, y, z); }

  // Rebuild a figure built with pivots (people.js) onto the full joint chain, keeping every mesh where it is.
  // P: { g, pelvisJ, spineJ, chestJ, head, L, Rg, AL, AR, fem, detail, skin, headScale }
  function rerig(P) {
    var g = P.g, olds = [P.pelvisJ, P.spineJ, P.chestJ, P.head].concat(P.L, P.Rg, P.AL, P.AR);
    P.AL[0].rotation.set(0, 0, 0); P.AR[0].rotation.set(0, 0, 0); P.AL[1].rotation.set(0, 0, 0); P.AR[1].rotation.set(0, 0, 0);
    g.updateMatrixWorld(true);
    function W(n) { return new T.Vector3().setFromMatrixPosition(n.matrixWorld); }
    var A = {}, par = {}, order = [];
    function J(name, parent, p) { A[name] = p; par[name] = parent; order.push(name); }
    var hd = W(P.head), hs = P.headScale || 1;
    J('pelvis', null, v(0, 0.72, 0));
    J('spine1', 'pelvis', v(0, 0.795, 0.009)); J('spine2', 'spine1', v(0, 0.875, 0.013)); J('spine3', 'spine2', v(0, 0.955, 0.004)); J('spine4', 'spine3', v(0, 1.03, -0.004));
    J('neck', 'spine4', v(0, 1.1, 0.006)); J('head', 'neck', hd); J('headTop', 'head', hd.clone().add(v(0, 0.14 * hs, 0)));
    var sides = [['L', -1, P.L, P.AL], ['R', 1, P.Rg, P.AR]];
    sides.forEach(function (sd) {
      var S = sd[0], s = sd[1], leg = sd[2], arm = sd[3];
      var sh = W(arm[0]), el = W(arm[1]), wr = W(arm[2]);
      J('clavicle' + S, 'spine4', v(s * 0.022, 1.06, 0.022)); J('scapula' + S, 'clavicle' + S, v(sh.x - s * 0.03, 1.048, -0.012));
      J('shoulder' + S, 'scapula' + S, sh); J('elbow' + S, 'shoulder' + S, el); J('forearm' + S, 'elbow' + S, el.clone().lerp(wr, 0.5)); J('wrist' + S, 'forearm' + S, wr);
      var hand = wr.clone().add(v(0, -0.03, 0.002)); J('hand' + S, 'wrist' + S, hand);
      {
        FINGERS.forEach(function (f) { var n = f[0], z = f[1], k = f[2], b = hand.clone().add(v(0, -0.036, z)); J(n + '1' + S, 'hand' + S, b); J(n + '2' + S, n + '1' + S, b.clone().add(v(0, -0.026 * k, 0))); J(n + '3' + S, n + '2' + S, b.clone().add(v(0, -0.043 * k, 0))); J(n + 'Tip' + S, n + '3' + S, b.clone().add(v(0, -0.057 * k, 0))); });
        var t1 = hand.clone().add(v(-s * 0.004, 0.006, 0.026)); J('thumb1' + S, 'hand' + S, t1); J('thumb2' + S, 'thumb1' + S, t1.clone().add(v(0, -0.019, 0.015))); J('thumb3' + S, 'thumb2' + S, t1.clone().add(v(0, -0.036, 0.024))); J('thumbTip' + S, 'thumb3' + S, t1.clone().add(v(0, -0.05, 0.03)));
      }
      var hp = W(leg[0]), kn = W(leg[1]), an = W(leg[2]);
      J('pelvisSide' + S, 'pelvis', v(s * 0.045, 0.71, 0)); J('hip' + S, 'pelvisSide' + S, hp); J('knee' + S, 'hip' + S, kn); J('ankle' + S, 'knee' + S, an);
      J('heel' + S, 'ankle' + S, an.clone().add(v(0, -0.04, -0.035))); var ft = an.clone().add(v(0, -0.045, 0.085)); J('foot' + S, 'ankle' + S, ft);
      for (var ti = 0; ti < 5; ti++) { var ta = ft.clone().add(v(s * (-0.022 + ti * 0.012), 0, 0.012)); J('toe' + (ti + 1) + 'a' + S, 'foot' + S, ta); J('toe' + (ti + 1) + 'b' + S, 'toe' + (ti + 1) + 'a' + S, ta.clone().add(v(0, 0, 0.018))); }
    });
    var N = {}, list = [], rest = {};
    order.forEach(function (n) {
      var j = new T.Group(); j.name = n; var pp = par[n] ? A[par[n]] : v(0, 0, 0);
      j.position.copy(A[n]).sub(pp); (par[n] ? N[par[n]] : g).add(j); N[n] = j; rest[n] = j.position.clone();
      if (!/Tip|heel|headTop/.test(n)) list.push(j);
    });
    g.updateMatrixWorld(true);
    // move every mesh off the old pivots onto the matching joint, keeping it exactly where it was
    var isOld = function (o) { return olds.indexOf(o) >= 0; };
    function move(from, to) { from.children.slice().forEach(function (c) { if (!isOld(c)) to.attach(c); }); }
    move(P.pelvisJ, N.pelvis); move(P.spineJ, N.spine2); move(P.chestJ, N.spine4); move(P.head, N.head);
    sides.forEach(function (sd) {
      var S = sd[0], leg = sd[2], arm = sd[3];
      move(leg[0], N['hip' + S]); move(leg[1], N['knee' + S]); move(leg[2], N['ankle' + S]);
      move(arm[0], N['shoulder' + S]); move(arm[1], N['elbow' + S]);
      arm[2].children.slice().forEach(function (c) { if (isOld(c)) return; if (c.userData.hand !== 'palm') { c.parent.remove(c); return; } N['hand' + S].attach(c); });
    });
    olds.forEach(function (o) { if (o.parent) o.parent.remove(o); });
    // fingers: three segments each for the people you see up close, one shaped piece per finger for the crowd
    if (!P.detail) {
      var one = new T.CapsuleGeometry(0.0108, 1, 3, 6), up1 = v(0, 1, 0);
      SIDES.forEach(function (sd) { var S = sd[0]; FINGERS.concat([['thumb']]).forEach(function (f) { var a = N[f[0] + '1' + S], d = N[f[0] + 'Tip' + S].getWorldPosition(new T.Vector3()).sub(a.getWorldPosition(new T.Vector3())), L = d.length(), m = new T.Mesh(one, P.skin); m.scale.set(1, Math.max(0.001, L - 0.008), 1); m.position.copy(d).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(up1, d.normalize()); m.castShadow = false; a.add(m); }); });
    }
    if (P.detail) {
      var seg = new T.CapsuleGeometry(0.0088, 1, 3, 6), segT = new T.CapsuleGeometry(0.0098, 1, 3, 6), up = v(0, 1, 0);
      SIDES.forEach(function (sd) {
        var S = sd[0];
        FINGERS.concat([['thumb']]).forEach(function (f) {
          [1, 2, 3].forEach(function (i) {
            var a = N[f[0] + i + S], b = N[f[0] + (i < 3 ? i + 1 : 'Tip') + S], d = b.position.clone(), L = d.length(), m = new T.Mesh(f[0] === 'thumb' ? segT : seg, P.skin);
            m.scale.set(1, Math.max(0.001, L - 0.008), 1); m.position.copy(d).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(up, d.normalize()); m.castShadow = false; a.add(m);
          });
        });
      });
    }
    return { N: N, list: list, rest: rest };
  }

  // Shoulder rhythm from Greybox: part of every arm lift comes from the blade rotating up and the collar bone rising,
  // and a forward reach slides the blade round the ribs. The socket gives up the same amount, so the hand stays put.
  function rhythm(N) {
    SIDES.forEach(function (sd) {
      var S = sd[0], s = sd[1], sh = N['shoulder' + S], sc = N['scapula' + S], cl = N['clavicle' + S];
      if (!sh) return;
      sc.rotation.set(0, 0, 0); cl.rotation.set(0, 0, 0);
      var abd = Math.max(0, sh.rotation.z * s), flex = Math.max(0, -sh.rotation.x);
      var up = 0.33 * abd, lift = 0.12 * Math.max(0, abd - 1.3);
      sc.rotation.z += s * up; cl.rotation.z += s * lift; sh.rotation.z -= s * (up + lift);
      var fwd = 0.25 * Math.min(flex, 1.6);
      sc.rotation.y -= s * fwd * 0.6; sc.rotation.z += s * 0.15 * Math.max(0, flex - 1.2); sh.rotation.z -= s * 0.15 * Math.max(0, flex - 1.2);
    });
  }
  // Finger curl from Greybox (0 open hand, 1 fist). Works on rigs with or without separate fingers.
  function curl(N, S, c) {
    var s = S === 'L' ? -1 : 1;
    FINGERS.forEach(function (f, i) { var a = N[f[0] + '1' + S]; if (!a) return; var k = c * (1 + i * 0.1); a.rotation.set(0, 0, -s * k * 0.9); N[f[0] + '2' + S].rotation.z = -s * k * 1.1; N[f[0] + '3' + S].rotation.z = -s * k * 0.7; });
    var t1 = N['thumb1' + S]; if (t1) { t1.rotation.set(-0.15, 0, -s * (0.2 + c * 0.35)); N['thumb2' + S].rotation.x = c * 0.45; N['thumb3' + S].rotation.x = c * 0.45; }
  }
  // Toes and the ball of the foot follow the ankle (heel lift bends the ball, as in Greybox).
  function feet(N, air) {
    SIDES.forEach(function (sd) {
      var S = sd[0], hip = N['hip' + S], kn = N['knee' + S], an = N['ankle' + S], ft = N['foot' + S]; if (!ft) return;
      var heelLift = Math.max(0, hip.rotation.x + kn.rotation.x + an.rotation.x); ft.rotation.x = -heelLift * 0.9 * (1 - (air || 0)) + 0.25 * (air || 0);
    });
  }

  /* ---------------- RAGDOLL (Greybox) ----------------
     Point masses at the main joints, distance constraints at bone length plus braces across chest and hips,
     integrated with Verlet at 120 Hz, then every bone aimed at its particle. Simulated in the local space of the
     figure's parent (the deck), so a tilted ship still falls "down" onto its own floor. */
  var RD_NODES = ['pelvis', 'spine2', 'spine4', 'neck', 'head', 'headTop', 'shoulderL', 'shoulderR', 'elbowL', 'elbowR', 'wristL', 'wristR', 'hipL', 'hipR', 'kneeL', 'kneeR', 'ankleL', 'ankleR', 'footL', 'footR'];
  var RD_BONES = [['pelvis', 'spine2'], ['spine2', 'spine4'], ['spine4', 'neck'], ['neck', 'head'], ['head', 'headTop'], ['spine4', 'shoulderL'], ['spine4', 'shoulderR'], ['shoulderL', 'elbowL'], ['elbowL', 'wristL'], ['shoulderR', 'elbowR'], ['elbowR', 'wristR'],
    ['pelvis', 'hipL'], ['pelvis', 'hipR'], ['hipL', 'kneeL'], ['kneeL', 'ankleL'], ['ankleL', 'footL'], ['hipR', 'kneeR'], ['kneeR', 'ankleR'], ['ankleR', 'footR']];
  var RD_BRACES = [['shoulderL', 'shoulderR'], ['hipL', 'hipR'], ['shoulderL', 'hipL'], ['shoulderR', 'hipR'], ['shoulderL', 'hipR'], ['shoulderR', 'hipL'], ['spine2', 'shoulderL'], ['spine2', 'shoulderR'], ['spine2', 'hipL'], ['spine2', 'hipR'], ['neck', 'shoulderL'], ['neck', 'shoulderR'], ['headTop', 'spine4'], ['pelvis', 'spine4']];
  var RD_AIM = [['spine1', 'spine2', 'spine2'], ['spine2', 'spine3', 'mid'], ['spine3', 'spine4', 'spine4'], ['spine4', 'neck', 'neck'], ['neck', 'head', 'head'], ['head', 'headTop', 'headTop']];
  ['L', 'R'].forEach(function (S) { RD_AIM.push(['clavicle' + S, 'scapula' + S, 'shoulder' + S], ['scapula' + S, 'shoulder' + S, 'shoulder' + S], ['shoulder' + S, 'elbow' + S, 'elbow' + S], ['elbow' + S, 'forearm' + S, 'wrist' + S], ['forearm' + S, 'wrist' + S, 'wrist' + S], ['pelvisSide' + S, 'hip' + S, 'hip' + S], ['hip' + S, 'knee' + S, 'knee' + S], ['knee' + S, 'ankle' + S, 'ankle' + S], ['ankle' + S, 'foot' + S, 'foot' + S]); });
  var t1 = new T.Vector3(), t2 = new T.Vector3(), tq = new T.Quaternion(), tm = new T.Matrix4();

  // m: a people.js figure (m.N, m.root, m.fig). opts: { floor: y, water: function (x, z) -> surface y or null, walls: [{x0,z0,x1,z1}], gravity }
  function ragdollStart(m, vel, spin, opts) {
    var R = m.rd = { on: true, t: 0, still: 0, pts: {}, list: [], cons: [], o: opts || {} }, par = m.root.parent; m.root.updateMatrixWorld(true);
    var h = 1 / 120, vx = vel.x, vy = vel.y, vz = vel.z, l = Math.hypot(vx, vz) || 1;
    RD_NODES.forEach(function (n) {
      var p = par.worldToLocal(new T.Vector3().setFromMatrixPosition(m.N[n].matrixWorld)), upper = ['head', 'headTop', 'neck', 'spine4', 'shoulderL', 'shoulderR'].indexOf(n) >= 0;
      var ex = upper ? vx / l * (spin || 0) : 0, ez = upper ? vz / l * (spin || 0) : 0;
      var q = { n: n, p: p, o: p.clone().sub(t1.set(vx + ex, vy, vz + ez).multiplyScalar(h)), r: n === 'pelvis' || n.indexOf('spine') === 0 ? 0.08 : (n.indexOf('head') === 0 ? 0.07 : 0.04) };
      R.pts[n] = q; R.list.push(q);
    });
    R.cons = RD_BONES.map(function (c) { return [c[0], c[1], 1]; }).concat(RD_BRACES.map(function (c) { return [c[0], c[1], 0.5]; })).map(function (c) { return { a: R.pts[c[0]], b: R.pts[c[1]], k: c[2], L: R.pts[c[0]].p.distanceTo(R.pts[c[1]].p) }; });
    if (!m.restDir) { m.restDir = {}; Object.keys(m.rest).forEach(function (n) { m.restDir[n] = m.rest[n].clone().normalize(); }); }
    R.impact = Math.hypot(vel.x, vel.y, vel.z) * 1.3;
    return R;
  }
  function rdCollide(R, q) {
    var o = R.o, p = q.p, r = q.r, floor = o.floor || 0, hit = false;
    if (p.y < floor + r) { p.y = floor + r; hit = true; }
    (o.walls || []).forEach(function (s) {
      if (p.x < s.x0 - r || p.x > s.x1 + r || p.z < s.z0 - r || p.z > s.z1 + r) return;
      var pen = [[p.x - (s.x0 - r), 'x', s.x0 - r], [(s.x1 + r) - p.x, 'x', s.x1 + r], [p.z - (s.z0 - r), 'z', s.z0 - r], [(s.z1 + r) - p.z, 'z', s.z1 + r]], best = pen[0];
      pen.forEach(function (e) { if (e[0] < best[0]) best = e; }); p[best[1]] = best[2];
    });
    if (hit) { q.o.x += (p.x - q.o.x) * 0.35; q.o.z += (p.z - q.o.z) * 0.35; }
    var wy = o.water ? o.water(p.x, p.z) : null;
    if (wy != null && p.y < wy) { q.o.lerp(p, 0.1); p.y += 0.0009 * (q.n === 'pelvis' || q.n.indexOf('spine') === 0 ? 1.3 : 0.7); }
  }
  function ragdollStep(m, dt) {
    var R = m.rd; if (!R || !R.on) return; var h = 1 / 120, steps = Math.min(8, Math.max(1, Math.round(dt / h))), g = (R.o.gravity || 9.8) * h * h, fastest = 0;
    R.t += dt;
    for (var k = 0; k < steps; k++) {
      R.list.forEach(function (q) { var vx = (q.p.x - q.o.x) * 0.996, vy = (q.p.y - q.o.y) * 0.996, vz = (q.p.z - q.o.z) * 0.996; q.o.copy(q.p); q.p.x += vx; q.p.y += vy - g; q.p.z += vz; });
      for (var it = 0; it < 6; it++) {
        R.cons.forEach(function (c) { t1.subVectors(c.b.p, c.a.p); var d = t1.length() || 1e-6, diff = (d - c.L) / d * 0.5 * c.k; c.a.p.addScaledVector(t1, diff); c.b.p.addScaledVector(t1, -diff); });
        if (it % 2 === 1) R.list.forEach(function (q) { rdCollide(R, q); });
      }
    }
    R.list.forEach(function (q) { fastest = Math.max(fastest, q.p.distanceTo(q.o) / h); });
    R.still = fastest < 0.4 ? R.still + dt : 0;
    ragdollPose(m);
  }
  function ragdollPose(m) {
    var R = m.rd, N = m.N, pts = R.pts, par = m.root.parent;
    var pel = pts.pelvis.p; m.root.position.set(pel.x, 0, pel.z); m.fig.rotation.set(0, 0, 0); m.fig.position.set(0, 0, 0); m.root.updateMatrixWorld(true);
    function W(n) { return par.localToWorld(pts[n].p.clone()); }
    var xa = W('hipR').sub(W('hipL')).normalize(), ya = W('spine2').sub(W('pelvis')).normalize(), za = new T.Vector3().crossVectors(xa, ya).normalize(); ya.crossVectors(za, xa).normalize();
    var qw = new T.Quaternion().setFromRotationMatrix(tm.makeBasis(xa, ya, za)), pq = N.pelvis.parent.getWorldQuaternion(new T.Quaternion()).invert();
    N.pelvis.quaternion.copy(pq.multiply(qw)); N.pelvis.position.copy(N.pelvis.parent.worldToLocal(W('pelvis'))); N.pelvis.updateWorldMatrix(false, false);
    var target = new T.Vector3(), jw = new T.Vector3();
    RD_AIM.forEach(function (a) {
      var j = N[a[0]]; if (!j) return; j.quaternion.identity(); j.updateWorldMatrix(false, false);
      if (a[2] === 'mid') target.copy(W('spine2')).add(W('spine4')).multiplyScalar(0.5); else target.copy(W(a[2]));
      jw.setFromMatrixPosition(j.matrixWorld); tq.setFromRotationMatrix(j.parent.matrixWorld).invert();
      var dl = target.sub(jw).applyQuaternion(tq); if (dl.lengthSq() > 1e-10) j.quaternion.setFromUnitVectors(m.restDir[a[1]], dl.normalize()); j.updateWorldMatrix(false, false);
    });
    curl(N, 'L', 0.35); curl(N, 'R', 0.35);
  }
  // Back to normal: joints to rest, figure where the pelvis came to rest, facing the way the body lay.
  function ragdollEnd(m) {
    var R = m.rd; if (!R) return null; var pts = R.pts;
    var ax = (pts.ankleL.p.x + pts.ankleR.p.x) / 2 - pts.pelvis.p.x, az = (pts.ankleL.p.z + pts.ankleR.p.z) / 2 - pts.pelvis.p.z;
    var x = new T.Vector3().subVectors(pts.shoulderR.p, pts.shoulderL.p), y = new T.Vector3().subVectors(pts.spine4.p, pts.pelvis.p), faceUp = new T.Vector3().crossVectors(x, y).y > 0;
    var from = new Map(); RD_AIM.forEach(function (a) { var j = m.N[a[0]]; if (j) from.set(j, j.quaternion.clone()); });
    var at = { x: pts.pelvis.p.x, z: pts.pelvis.p.z, faceUp: faceUp, yaw: faceUp ? Math.atan2(ax, az) : Math.atan2(-ax, -az), from: from, impact: R.impact || 0 };
    R.on = false; m.rd = null;
    Object.keys(m.rest).forEach(function (n) { var j = m.N[n]; j.position.copy(m.rest[n]); j.quaternion.identity(); });
    return at;
  }

  /* ---------------- GREYBOX MOVES ----------------
     src/greybox-moves.js is generated from Greybox by tools/sync_greybox.py. This binds those functions to one
     New Horizon figure: its joints, a little "P" (where it is and what it is doing) and Greybox's anim state. */
  var GB_UNIT = 0.72;   // Greybox pelvis height (1.0) in New Horizon figure units
  var GB_FINGERS = [['index', 0.032, 1], ['middle', 0.011, 1.08], ['ring', -0.011, 1], ['pinky', -0.032, 0.8]];
  function gbBind(m) {
    if (!root.GB_MOVES || !m.N) return null;
    var ctx = { nodes: m.N, jointList: m.joints, SIDES: SIDES, FINGERS: GB_FINGERS, RD: { on: false }, TUNE: { jumpV: 6 }, cam: { yaw: 0 },
      P: { act: null, pos: new T.Vector3(), vel: new T.Vector3(), yaw: 0, visY: 0, grounded: true, jumpKind: null, form: 'human', crouch: false, brace: 0 },
      anim: { phase: 0, pelvisH: 1, gait: 0, run: 0, air: 0, crouch: 0, land: 0 }, rig: new T.Object3D(), look: null, from: null,
      stub: function () {}, sfx: function () {}, shiftK: function () { return 0; }, gripOn: function () { return false; } };
    ctx.lookTarget = function () { return ctx.look; };
    var soles = ['heelL', 'heelR', 'footL', 'footR'].map(function (n) { return m.N[n]; }), tv = new T.Vector3();
    ctx.plantFeet = function (dt, lift) {
      var pel = m.N.pelvis; pel.position.y = m.rest.pelvis.y;
      // the crowd (m.feetFast, set by the page): only the four sole chains are needed here, not all ~260 parts of the body
      if (m.feetFast) { for (var si = 0; si < soles.length; si++) soles[si].updateWorldMatrix(true, false); } else m.fig.updateMatrixWorld(true);
      var low = Infinity; soles.forEach(function (sp) { m.fig.worldToLocal(tv.setFromMatrixPosition(sp.matrixWorld)); low = Math.min(low, tv.y); });
      var target = Math.max(m.rest.pelvis.y * 0.15, Math.min(m.rest.pelvis.y * 1.12, m.rest.pelvis.y + (0.018 - low)));
      ctx.anim.nhH = ctx.anim.nhH == null ? target : ctx.anim.nhH + (target - ctx.anim.nhH) * Math.min(1, (dt || 0.016) * 30);
      pel.position.y = ctx.anim.nhH + (lift || 0) * GB_UNIT;
    };
    var bq = new T.Quaternion();
    ctx.blendFromRagdoll = function (dt) {
      var a = ctx.P.act; if (!ctx.from || !a) return; a.blendT = (a.blendT || 0) + dt;
      var k = Math.min(1, a.blendT / 0.4), w = 1 - k * k * (3 - 2 * k); if (w <= 0) { ctx.from = null; return; }
      ctx.from.forEach(function (q, j) { bq.copy(j.quaternion); j.quaternion.copy(q).slerp(bq, 1 - w); });
    };
    m.gb = { ctx: ctx, moves: root.GB_MOVES(ctx) };
    return m.gb;
  }
  // Greybox locomotion: speed in New Horizon units per second, yaw of the figure, optional thing to look at.
  function gbPose(m, dt, t, speed, yaw, look) {
    var G = m.gb || gbBind(m); if (!G) return false; var c = G.ctx;
    c.P.act = null; c.P.vel.set(0, 0, speed * 1.15); c.P.yaw = yaw || 0; c.cam.yaw = (yaw || 0) + Math.PI; c.look = look || null;
    G.moves.pose(dt, t); G.moves.shoulderRhythm && root.NH_RIG.rhythm(m.N);
    m.N.pelvis.position.x = m.rest.pelvis.x; m.N.pelvis.position.z = m.rest.pelvis.z;
    return true;
  }
  // after a ragdoll: Greybox picks how to get up from how the body lies (back, front, kip-up, knees)
  function gbGetUpStart(m, info) {
    var G = m.gb || gbBind(m); if (!G) return null; var r = Math.random(), faceUp = info.faceUp, v = '';
    if (faceUp && info.impact > 6 && r < 0.4) v = 'kip'; else if (r < (faceUp ? 0.6 : 0.5)) v = 'kneel';
    var start = v === 'kip' ? 1.0 : v === 'kneel' ? 0.25 : faceUp ? 1.4 : 0.25, dur = v === 'kip' ? 2.15 : v === 'kneel' ? 2.1 : faceUp ? 2.4 : 2.2;
    G.ctx.from = info.from; G.ctx.P.yaw = info.yaw; G.ctx.P.act = { type: 'bonk', heavy: true, front: !faceUp, variant: v, t: start, dur: dur, blendT: 0 };
    return { left: dur - start, yaw: info.yaw };
  }
  function gbGetUpStep(m, dt, t) {
    var G = m.gb; if (!G || !G.ctx.P.act) return false; var a = G.ctx.P.act; a.t += dt;
    var f = a.variant === 'kip' ? G.moves.poseKipup : a.variant === 'kneel' ? G.moves.poseGetupKneel : a.front ? G.moves.poseGetupFront : G.moves.poseKnockdown;
    f(dt, t); m.N.pelvis.position.set(m.rest.pelvis.x, m.N.pelvis.position.y * GB_UNIT, m.rest.pelvis.z); m.fig.rotation.y = G.ctx.P.yaw;
    if (a.t >= a.dur) { G.ctx.P.act = null; return false; } return true;
  }

  // Run any Greybox action pose for one frame. kind: 'swim' | 'vault' | 'climb' | 'mantle' | 'stumble' | 'wallcatch'.
  // st holds what that pose reads (vault: {t, dur}; climb: {phase}; mantle: {t}; stumble/wallcatch: Greybox's act fields).
  function gbAct(m, kind, st, dt, t, speed, yaw) {
    var G = m.gb || gbBind(m); if (!G) return false; var c = G.ctx, P = c.P, planted = false, pf = c.plantFeet;
    c.plantFeet = function (d, l) { planted = true; pf(d, l); };
    P.yaw = yaw || 0; P.vel.set(0, 0, (speed || 0) * 1.15); P.vault = P.climb = P.mantle = null; P.act = null;
    if (kind === 'swim') { c.anim.phase += dt * Math.PI * 2 * (0.5 + 0.25 * Math.min(2, speed || 0)); G.moves.poseSwim(dt, t); }
    else if (kind === 'vault') { P.vault = st; G.moves.poseVault(dt, t); }
    else if (kind === 'climb') { P.climb = st; G.moves.poseClimb(dt, t); }
    else if (kind === 'mantle') { P.mantle = st; G.moves.poseMantle(dt, t); }
    else if (kind === 'stumble') { P.act = Object.assign({ type: 'stumble' }, st); G.moves.poseStumble(dt, t); }
    else if (kind === 'wallcatch') { P.act = Object.assign({ type: 'wallcatch' }, st); G.moves.poseWallCatch(dt, t); }
    c.plantFeet = pf; P.act = null;
    var pel = m.N.pelvis; pel.position.x = m.rest.pelvis.x; pel.position.z = m.rest.pelvis.z; if (!planted) pel.position.y *= GB_UNIT;
    rhythm(m.N); return true;
  }

  root.NH_RIG = { rerig: rerig, gbBind: gbBind, gbPose: gbPose, gbAct: gbAct, gbGetUpStart: gbGetUpStart, gbGetUpStep: gbGetUpStep, rhythm: rhythm, curl: curl, feet: feet, ragdollStart: ragdollStart, ragdollStep: ragdollStep, ragdollEnd: ragdollEnd, SIDES: SIDES };
})(typeof window !== 'undefined' ? window : this);

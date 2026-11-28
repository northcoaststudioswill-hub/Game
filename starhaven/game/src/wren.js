// Starhaven — Wren's body: a small jointed figure (knees, elbows, two daggers) posed per move, drawn with a dark
// outline so she reads on any background, plus the tapered slash crescents her blades leave.
// Angles: 0 = pointing down, -1.57 = straight forward, -3.14 = straight up, +1.57 = straight back.
(function (SH) {
  const W = SH.wren = {};
  const SS = 3;                                 // she is drawn three times finer than the world and laid in smoothly
  const OX = 64, OY = 96;                       // where her feet sit on the sprite canvas
  let cv = null, mask = null, outc = null;
  function ensure() {
    if (cv) return;
    cv = document.createElement('canvas'); cv.width = 128 * SS; cv.height = 116 * SS;
    mask = document.createElement('canvas'); mask.width = 128 * SS; mask.height = 116 * SS;
    outc = document.createElement('canvas'); outc.width = 128 * SS; outc.height = 116 * SS;
  }
  const lerp = (a, b, k) => a + (b - a) * k;
  const easeOut = k => 1 - Math.pow(1 - Math.max(0, Math.min(1, k)), 3);
  const mix = (A, B, k) => { const o = {}; for (const key in A) { const a = A[key], b = B[key] !== undefined ? B[key] : a; o[key] = Array.isArray(a) ? [lerp(a[0], b[0], k), lerp(a[1], b[1], k)] : typeof a === 'number' ? lerp(a, b, k) : (k < 0.5 ? a : b); } return o; };

  // ---------------------------------------------------------------- poses
  const BASE = { yaw: 0.52, twist: 0, hyaw: 0.12, grip: 0, lean: 0, crouch: 0, ox: 0, legF: [0.06, 0], legB: [-0.08, 0.05], armF: [-0.2, -0.35], armB: [0.28, -0.2], cloak: 0, lift: 0, sx: 1, sy: 1 };
  const P = (o) => Object.assign({}, BASE, o);
  const POSES = {
    rise: P({ legF: [-0.9, 1.1], legB: [0.35, 0.7], armF: [-2.3, -0.3], armB: [1.0, -0.4], lift: 4, sx: 0.93, sy: 1.08 }),
    apex: P({ legF: [-1.0, 1.4], legB: [-0.3, 1.2], armF: [-1.6, -0.5], armB: [1.2, -0.5] }),
    fall: P({ legF: [0.35, 0.25], legB: [-0.45, 0.6], armF: [-2.7, 0.1], armB: [2.5, -0.1], lift: -7 }),
    dash: P({ grip: 1, lean: 0.62, legF: [1.0, 0.25], legB: [1.25, 0.35], armF: [1.45, 0.1], armB: [1.7, 0.1], cloak: 1, sx: 1.1, sy: 0.92 }),
    hurt: P({ lean: -0.4, legF: [-0.6, 0.6], legB: [0.5, 0.4], armF: [-2.4, -0.5], armB: [2.2, 0.4] }),
    cast: P({ lean: 0.08, legF: [-0.35, 0.1], legB: [0.4, 0.1], armF: [-1.5, 0], armB: [0.7, -0.3] }),
    charge: P({ lean: -0.06, crouch: 2, legF: [-0.3, 0.3], legB: [0.45, 0.3], armF: [-1.15, -0.7], armB: [0.2, -1.0] }),
    wall: P({ lean: -0.16, ox: -2, legF: [-0.55, 1.0], legB: [0.95, 0.5], armF: [-0.7, -0.7], armB: [2.5, -0.35], cloak: 0.3, lift: -4 }),   // sliding down a wall at her back
    bow: P({ lean: -0.04, legF: [-0.3, 0.1], legB: [0.4, 0.1], armF: [-1.52, 0], armB: [-1.0, -1.3] }),
  };
  // attacks: a wind-up pose and a strike pose; the swing eases from one to the other
  const SWINGS = {
    high: [P({ lean: -0.12, legF: [-0.2, 0.2], legB: [0.3, 0.1], armF: [-3.3, -0.5], armB: [0.9, -0.5] }),
           P({ lean: 0.32, ox: 3, legF: [-0.7, 0.35], legB: [0.6, 0.1], armF: [-0.75, 0.05], armB: [1.3, -0.3], cloak: 0.5 })],
    low: [P({ lean: 0.25, ox: 3, legF: [-0.6, 0.3], legB: [0.55, 0.1], armF: [-0.6, 0], armB: [0.5, 0.2] }),
          P({ lean: 0.05, ox: 4, legF: [-0.5, 0.2], legB: [0.6, 0.15], armF: [1.0, -0.8], armB: [-2.6, -0.2], cloak: 0.6 })],
    big: [P({ lean: -0.2, crouch: 3, legF: [-0.3, 0.5], legB: [0.3, 0.5], armF: [-3.5, -0.2], armB: [1.4, -0.6] }),
          P({ lean: 0.45, crouch: 2, ox: 7, legF: [-0.95, 0.5], legB: [0.85, 0.05], armF: [-0.35, 0.1], armB: [-2.7, -0.1], cloak: 1 })],
    down: [P({ legF: [-1.0, 1.5], legB: [-0.4, 1.4], armF: [-0.5, -0.4], armB: [0.5, 0.4] }),
           P({ legF: [-1.1, 1.6], legB: [-0.5, 1.5], armF: [0.12, 0], armB: [-0.12, 0], sx: 0.92, sy: 1.08 })],
    thrust: [P({ lean: 0.5, legF: [0.8, 0.2], legB: [1.1, 0.3], armF: [-0.4, -1.2], armB: [1.4, 0] }),
             P({ lean: 0.7, ox: 4, legF: [1.0, 0.2], legB: [1.3, 0.3], armF: [-1.52, 0], armB: [1.7, 0.1], cloak: 1, sx: 1.12, sy: 0.9 })],
    up: [P({ lean: 0.2, crouch: 4, legF: [-0.4, 0.8], legB: [0.3, 0.8], armF: [-0.2, -0.2], armB: [0.6, -0.4] }),
         P({ lean: -0.18, legF: [0.25, 0.1], legB: [-0.3, 0.7], armF: [-3.05, 0], armB: [1.1, -0.2], sx: 0.92, sy: 1.1, lift: 5 })],
  };

  // how the body turns in depth for each move: wound back before a cut and thrown through it; side-on in a dash
  for (const k in SWINGS) { SWINGS[k][0].twist = -0.55; SWINGS[k][1].twist = 0.62; SWINGS[k][1].yaw = 0.4; }
  SWINGS.down[0].twist = SWINGS.down[1].twist = 0; SWINGS.thrust[0].twist = -0.3; SWINGS.thrust[1].twist = 0.25; SWINGS.thrust[0].yaw = SWINGS.thrust[1].yaw = 0.16;
  POSES.dash.yaw = 0.14; POSES.wall.yaw = 0.3; POSES.wall.hyaw = 0.5; POSES.bow.yaw = 0.16; POSES.bow.twist = 0.55; POSES.bow.hyaw = -0.35; POSES.hurt.twist = -0.3; POSES.cast.twist = 0.4; POSES.charge.twist = -0.3; POSES.fall.yaw = 0.62; POSES.rise.yaw = 0.42;
  W.poseOf = function (p) {
    if (p.dashT > 0 && !(p.swing && p.swing.kind === 'thrust')) return 'dash';
    if (p.stun > 0) return 'hurt';
    if (p.swing) return 'swing';
    if (p.bowT > 0) return 'bow';
    if (p.castT > 0) return 'cast';
    if (p.chargeT > 6) return 'charge';
    if (!p.grounded && p.wallSlide) return 'wall';
    if (!p.grounded) return p.vy < -1 ? 'rise' : p.vy > 1.5 ? 'fall' : 'apex';
    if (Math.abs(p.vx) > 0.4) return 'run';
    return 'idle';
  };

  function buildPose(p, name, ghost) {
    const a = p.anim;
    if (name === 'run') {
      const ph = a.run * Math.PI, s = Math.sin(ph), c = Math.cos(ph);
      const sp = Math.min(1, Math.abs(p.vx) / 3.2), sw = 0.55 + 0.45 * sp;   // a walk at low speed, a full run at speed
      // each leg: the thigh swings; the knee folds as the leg comes forward and straightens to meet the ground
      const leg = (sn, cs) => [sn * 1.12 * sw - 0.1, 0.15 + Math.max(0, -cs) * 1.55 * sw + Math.max(0, cs) * 0.3];
      // a hunter's run: pitched forward, head level and looking where she goes, a long stride with a lift at each push
      return P({ yaw: 0.26, twist: s * 0.34 * sw, hyaw: -0.02 - s * 0.05 * sw, lean: 0.17 + 0.17 * sp, crouch: 0.7 + Math.abs(c) * 1.9 * sw, legF: leg(s, c), legB: leg(-s, -c),
        // arms swing against the legs, low and loose, the elbow folding as each comes forward; the blades are held
        // point-down (forward grip) so they swing with the stride. (Held back along level forearms they made a bar
        // across her chest that never moved: the run read as a shuffle.)
        armF: [-s * 1.05 * sw + 0.2, -0.55 - 0.45 * Math.max(0, s)], armB: [s * 1.05 * sw + 0.25, -0.55 - 0.45 * Math.max(0, -s)], grip: 0, cloak: 0.35 + 0.6 * sp, lift: Math.abs(s) * 2.4 * sp });
    }
    if (name === 'idle') {
      // She is a hunter: she never quite stands still. She breathes, settles her weight from one foot to the other,
      // and every so often does one of three things: turns a blade over to look along its edge, rolls the shoulder
      // that carried the bow for ten years, or lifts her head to the sky she now belongs to.
      const b = Math.sin(a.t * 0.06), b2 = Math.sin(a.t * 0.023), sway = Math.sin(a.t * 0.017);
      const beat = (period, len, off) => { const u = ((a.t + off) % period + period) % period; if (u > len) return 0; const k = Math.min(1, Math.min(u, len - u) / (len * 0.25)); return k * k * (3 - 2 * k); };
      const edge = beat(660, 110, 300), roll = beat(660, 70, 80), sky = SH.game.mortal ? 0 : beat(660, 120, 520);
      return P({ yaw: 0.6 + sway * 0.05, twist: b2 * 0.06 + roll * 0.2 - edge * 0.15, hyaw: 0.22 + Math.sin(a.t * 0.011) * 0.2 - edge * 0.35, crouch: b * 0.6 + 0.6 + roll * 0.8, ox: sway * 0.7, lean: b2 * 0.012 - sky * 0.07 + edge * 0.03,
        legF: [0.06 + sway * 0.05, 0.02], legB: [-0.08 + sway * 0.05, 0.05 + Math.max(0, -sway) * 0.12],
        armF: [-0.2 + b * 0.05 - edge * 1.0, -0.35 + b2 * 0.04 - edge * 0.85], armB: [0.28 - b * 0.05 + roll * 0.5, -0.2 - roll * 0.5],
        grip: edge * 0.5, cloak: 0.06 + b2 * 0.05 + sky * 0.08, lift: sky * 1.5, sy: 1 + b * 0.008 }); }
    if (name === 'rise' || name === 'apex' || name === 'fall') {   // one continuous arc through the air, by how fast she is rising or falling
      const k = Math.max(0, Math.min(1, (p.vy + 5) / 10));
      return k < 0.5 ? mix(POSES.rise, POSES.apex, k * 2) : mix(POSES.apex, POSES.fall, (k - 0.5) * 2);
    }
    if (name === 'swing' && !ghost) {
      const s = p.swing, d = s.def, pair = SWINGS[d.arc] || SWINGS.high;
      const k = easeOut((s.f - 0.5) / Math.max(1, d.active[0] + 2));
      let pose = mix(pair[0], pair[1], k);
      // in the air the legs stay tucked
      if (!p.grounded && d.arc !== 'down' && d.arc !== 'thrust' && d.arc !== 'up') { pose.legF = [-0.9, 1.2]; pose.legB = [0.2, 0.9]; pose.crouch = 0; }
      return pose;
    }
    if (name === 'bow') { const a = p.aim || 0, pull = p.bowT > 8 ? 1 : 0; return Object.assign({}, POSES.bow, { armF: [-1.52 - a, 0], armB: [-1.25 - a * 0.85 + pull * 0.35, -1.5 - pull * 0.5], lean: -0.04 - a * 0.08 }); }   // the bow arm straight; the far hand at the string, drawn back to her cheek
    return POSES[name] || BASE;
  }

  // ---------------------------------------------------------------- drawing the figure (facing right, feet at 0,0)
  const COL = { skin: '#f6dcc6', hair: '#e0703f', hairD: '#a8452a', tunic: '#2f8f7a', tunicD: '#1f6656', tunicL: '#49b39a', cloak: '#2c3d74', cloakD: '#1c2850', cloakL: '#4a62a8', legs: '#3b3150', legsD: '#2a2238', boots: '#6a4430', belt: '#7a5632', blade: '#f2fbff', bladeD: '#9fc0d8', gold: '#ffd27a', goldD: '#d9973f' };

  // Below, she wears the hunter's green she left home in. Once she is Lit, she dresses as Starhaven does:
  // dusk blue with silver, a cloak like a piece of the night with stars in it.
  const MORTAL = { tunic: '#2f8f7a', tunicD: '#1f6656', tunicL: '#49b39a', cloak: '#2c3d74', cloakD: '#1c2850', cloakL: '#4a62a8' };
  const LIT = { tunic: '#4a46a6', tunicD: '#2e2b78', tunicL: '#7a76d8', cloak: '#16143a', cloakD: '#0b0a22', cloakL: '#3a3478' };
  // A limb segment: tapered, with a shaded back edge so it reads as round, and rounded where it ends.
  function seg(g, len, w, col, round, w2) {
    w2 = w2 || w * 0.8;
    g.fillStyle = col; g.beginPath(); g.moveTo(-w / 2, 0); g.lineTo(w / 2, 0); g.lineTo(w2 / 2, len); g.lineTo(-w2 / 2, len); g.fill();
    g.fillStyle = 'rgba(10,8,30,0.22)'; g.beginPath(); g.moveTo(-w / 2, 0); g.lineTo(-w / 2 + w * 0.32, 0); g.lineTo(-w2 / 2 + w2 * 0.32, len); g.lineTo(-w2 / 2, len); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.14)'; g.beginPath(); g.moveTo(w / 2 - w * 0.22, 0); g.lineTo(w / 2, 0); g.lineTo(w2 / 2, len); g.lineTo(w2 / 2 - w2 * 0.22, len); g.fill();
    if (round) { g.fillStyle = col; g.beginPath(); g.arc(0, len, w2 / 2, 0, 6.3); g.fill(); }
  }
  function limb2(g, x, y, a1, a2, l1, l2, w, c1, c2, hand, mid) {
    g.save(); g.translate(x, y); g.rotate(a1);
    g.fillStyle = c1; g.beginPath(); g.arc(0, 0.4, w / 2, 0, 6.3); g.fill();                       // a rounded shoulder or hip
    seg(g, l1, w, c1, false, w * 0.86);
    g.translate(0, l1 - 0.6); g.fillStyle = c1; g.beginPath(); g.arc(0, 0, w * 0.43, 0, 6.3); g.fill();   // elbow or knee
    if (mid) mid(g);
    g.rotate(a2); seg(g, l2, w * 0.84, c2, false, w * 0.66);
    if (hand) { g.translate(0, l2); hand(g); }
    g.restore();
  }
  // Wren's daggers. Below she carries plain hunting steel; Starborn, a pair forged for her of star-steel:
  // a leaf blade with a bright edge and a violet fuller, a crescent guard, a wrapped grip and a star for a pommel.
  function dagger(g) {
    const star = !SH.game.mortal;
    g.fillStyle = '#2a2236'; g.fillRect(-0.95, -2.4, 1.9, 3.8);                                      // grip
    g.fillStyle = star ? '#8a7ad0' : '#8a6444'; g.fillRect(-0.95, -1.6, 1.9, 0.5); g.fillRect(-0.95, -0.4, 1.9, 0.5); g.fillRect(-0.95, 0.7, 1.9, 0.4);   // the wrap
    g.fillStyle = COL.gold; g.beginPath(); g.arc(0, -2.9, 1.15, 0, 6.3); g.fill(); g.fillStyle = '#fff6d8'; g.fillRect(-0.3, -3.3, 0.6, 0.6);                // pommel
    g.fillStyle = COL.goldD; g.beginPath(); g.moveTo(-3.2, 1.2); g.quadraticCurveTo(0, 3.0, 3.2, 1.2); g.lineTo(2.5, 2.3); g.quadraticCurveTo(0, 3.7, -2.5, 2.3); g.fill();   // crescent guard
    g.fillStyle = COL.gold; g.fillRect(-0.8, 1.7, 1.6, 0.9);
    g.fillStyle = COL.blade; g.beginPath(); g.moveTo(-1.5, 2.6); g.quadraticCurveTo(-2.0, 8.5, 0, 15); g.quadraticCurveTo(1.7, 8.5, 1.35, 2.6); g.fill();        // the leaf of the blade
    g.fillStyle = COL.bladeD; g.beginPath(); g.moveTo(0.1, 2.6); g.lineTo(0, 15); g.quadraticCurveTo(1.7, 8.5, 1.35, 2.6); g.fill();                         // its far bevel
    g.strokeStyle = star ? '#b9a8ff' : '#7a8aa0'; g.lineWidth = 0.45; g.beginPath(); g.moveTo(-0.15, 3.6); g.lineTo(-0.05, 11.5); g.stroke();              // the fuller
    g.strokeStyle = '#ffffff'; g.lineWidth = 0.35; g.beginPath(); g.moveTo(-1.45, 3.2); g.quadraticCurveTo(-1.8, 8.5, -0.1, 14.4); g.stroke();              // the bright edge
  }

  function figure(g, p, S, o) {
    const mortal = SH.game.mortal, t = p.anim.t;
    Object.assign(COL, mortal ? MORTAL : LIT);
    const steel = '#8f96c0', steelL = '#dfe4f8', steelD = '#555a86', leather = '#6a4430', leatherD = '#3a2618', leatherL = '#8a5a3c';
    const hip = -17 + S.crouch;
    // a bracer on the forearm, drawn from the wrist back up the arm
    const bracer = gg => { gg.fillStyle = mortal ? leatherD : steelD; gg.fillRect(-2.1, -6.2, 4.2, 4.6); gg.fillStyle = mortal ? leather : steel; gg.fillRect(-1.5, -6.2, 3.6, 4.6);
      gg.fillStyle = mortal ? leatherL : steelL; gg.fillRect(1.2, -6.2, 0.9, 4.6); gg.fillRect(-2.1, -6.4, 4.2, 0.6); gg.fillRect(-2.1, -2.0, 4.2, 0.5);
      if (!mortal) { gg.fillStyle = COL.gold; gg.fillRect(-0.4, -4.6, 0.8, 1.6); gg.fillRect(-0.9, -4.1, 1.8, 0.6); } };
    const fist = (gg, col) => { gg.fillStyle = col; gg.beginPath(); gg.arc(0, 0.2, 1.9, 0, 6.3); gg.fill(); gg.fillStyle = 'rgba(0,0,0,0.18)'; gg.fillRect(-1.9, 0.6, 3.8, 0.5); };
    const knee = gg => { gg.fillStyle = mortal ? leatherD : steelD; gg.beginPath(); gg.ellipse(0.6, 0, 2.4, 2.9, 0, 0, 6.3); gg.fill(); gg.fillStyle = mortal ? leather : steel; gg.beginPath(); gg.ellipse(0.9, -0.2, 1.7, 2.2, 0, 0, 6.3); gg.fill(); gg.fillStyle = mortal ? leatherL : steelL; gg.fillRect(1.2, -1.6, 0.8, 1.6); };
    const boot = (gg, back) => { const c = back ? leatherD : leather;
      gg.fillStyle = c; gg.fillRect(-2.6, -8.2, 5.2, 6.6);                                             // the shaft
      gg.beginPath(); gg.moveTo(-2.6, -3.6); gg.lineTo(2.6, -3.6); gg.quadraticCurveTo(5.4, -3.0, 5.2, 0); gg.lineTo(-2.6, 0); gg.fill();   // the foot
      if (!back) { gg.fillStyle = leatherL; gg.fillRect(-2.9, -8.6, 5.8, 1.5); gg.fillRect(1.6, -7, 0.8, 4); gg.fillStyle = 'rgba(255,255,255,0.18)'; gg.fillRect(2.6, -3.2, 1.8, 0.7);
        gg.fillStyle = COL.gold; gg.fillRect(-0.6, -5.4, 1.2, 1.0); }                                   // cuff, seam, a buckle
      gg.fillStyle = '#1c1220'; gg.fillRect(-2.7, -0.7, 8, 1.0); };                                    // the sole
    g.save();
    g.translate(S.ox, 0);
    // back arm and its dagger (behind everything)
    g.save(); g.translate(0, hip); g.rotate(S.lean);
    limb2(g, -1, -13, S.armB[0], S.armB[1], 6, 6, 3.6, COL.tunicD, COL.tunicD, gg => { bracer(gg); fist(gg, '#d9b89c'); if (o.blades) { gg.rotate(S.grip * 2.75); dagger(gg); } });
    g.restore();
    // back leg
    limb2(g, -1.5, hip, S.legB[0], S.legB[1], 9, 9, 4.6, COL.legsD, COL.legsD, gg => boot(gg, true));
    // cloak: two layers, fold lines, a trimmed hem
    g.save(); g.translate(0, hip); g.rotate(S.lean);
    const fl = S.cloak, lf = S.lift, wav = Math.sin(t * 0.25) * fl * 2;
    const hx = -10 - fl * 9, hyy = 6 + lf - fl * 9 + wav;
    g.fillStyle = COL.cloakD; g.beginPath(); g.moveTo(-3, -15.5); g.quadraticCurveTo(-8 - fl * 4, -6, hx, hyy); g.lineTo(-4 - fl * 4, 9 + lf * 0.6 - fl * 5); g.quadraticCurveTo(0, -2, 2, -13); g.fill();
    g.fillStyle = COL.cloak; g.beginPath(); g.moveTo(-3, -15.5); g.quadraticCurveTo(-7 - fl * 4, -6, -8 - fl * 8, 3 + lf - fl * 8 + wav); g.lineTo(-2, 2 + lf * 0.4); g.lineTo(3, -14); g.fill();
    g.strokeStyle = COL.cloakL; g.lineWidth = 0.5; g.beginPath(); g.moveTo(-2.5, -13); g.quadraticCurveTo(-5 - fl * 3, -5, -6 - fl * 6, 3 + lf - fl * 7 + wav); g.moveTo(-0.5, -12); g.quadraticCurveTo(-2 - fl * 2, -5, -3.5 - fl * 3, 2.5 + lf * 0.6 - fl * 3); g.stroke();
    g.strokeStyle = mortal ? '#6a7ac0' : '#c8b8ff'; g.lineWidth = 0.7; g.beginPath(); g.moveTo(hx, hyy); g.lineTo(-4 - fl * 4, 9 + lf * 0.6 - fl * 5); g.stroke();   // the hem
    if (!mortal) {   // stars in the cloak, twinkling one at a time
      for (let i = 0; i < 7; i++) { const u = (i + 1) / 8, a = 0.4 + 0.6 * Math.abs(Math.sin(t * 0.05 + i * 1.9)); g.globalAlpha = a; g.fillStyle = i % 2 ? '#fff6d8' : '#c8b8ff'; const sx2 = -3 + (-6 - fl * 7) * u + (i % 3) * 1.2, sy2 = -14 + (16 + lf - fl * 7) * u + wav * u; g.fillRect(sx2, sy2, 0.7, 0.7); if (i % 3 === 0) { g.fillRect(sx2 - 0.6, sy2 + 0.2, 1.9, 0.3); g.fillRect(sx2 + 0.2, sy2 - 0.6, 0.3, 1.9); } }
      g.globalAlpha = 1;
    }
    g.restore();
    // front leg
    limb2(g, 1.5, hip, S.legF[0], S.legF[1], 9, 9, 5, COL.legs, COL.legs, gg => boot(gg, false), knee);
    // torso and head lean together
    g.save(); g.translate(0, hip); g.rotate(S.lean);
    // the sheaths on her back hip
    g.fillStyle = leatherD; g.save(); g.translate(-4.6, -1); g.rotate(0.5); g.fillRect(-1.1, 0, 2.2, 7.5); g.fillStyle = COL.gold; g.fillRect(-1.1, 0, 2.2, 0.8); g.restore();
    // the tunic: shoulders wider than the waist, then flaring over the hips
    g.fillStyle = COL.tunic; g.beginPath(); g.moveTo(-5.4, -15); g.lineTo(5.6, -15); g.lineTo(5.0, -8); g.lineTo(4.4, -2); g.lineTo(6.6, 4.6); g.lineTo(-6.2, 4.6); g.lineTo(-4.4, -2); g.lineTo(-5.0, -8); g.fill();
    g.fillStyle = COL.tunicD; g.beginPath(); g.moveTo(-5.4, -15); g.lineTo(-2.6, -15); g.lineTo(-2.4, -2); g.lineTo(-3.4, 4.6); g.lineTo(-6.2, 4.6); g.lineTo(-4.4, -2); g.lineTo(-5.0, -8); g.fill();   // the side in shadow
    g.fillStyle = COL.tunicL; g.beginPath(); g.moveTo(3.6, -14.5); g.lineTo(5.6, -15); g.lineTo(5.0, -8); g.lineTo(4.4, -3); g.lineTo(3.4, -3); g.fill();                                      // the lit edge of the chest
    g.strokeStyle = COL.tunicD; g.lineWidth = 0.5; g.beginPath(); g.moveTo(1.6, -11); g.lineTo(1.4, -2.5); g.moveTo(0.4, 0.5); g.lineTo(-0.4, 4.4); g.moveTo(3.4, 0.5); g.lineTo(4.4, 4.4); g.stroke();   // seams and folds
    g.fillStyle = COL.gold; g.beginPath(); g.moveTo(-6.2, 3.8); g.lineTo(6.5, 3.8); g.lineTo(6.6, 4.7); g.lineTo(-6.2, 4.7); g.fill();                    // the hem
    if (!mortal) { g.fillStyle = '#dfe6ff'; for (let i = 0; i < 3; i++) g.fillRect(0.9 + (i % 2) * 0.5, -10.5 + i * 2.6, 1.2, 0.5); }                     // silver lacing
    // the strap of her quiver or sheath, across the chest
    g.strokeStyle = leatherD; g.lineWidth = 2.0; g.beginPath(); g.moveTo(-4.6, -14.2); g.lineTo(5.0, -3); g.stroke();
    g.strokeStyle = leatherL; g.lineWidth = 0.5; g.beginPath(); g.moveTo(-4.0, -14.4); g.lineTo(5.4, -3.6); g.stroke();
    g.fillStyle = COL.gold; g.fillRect(0.2, -9.6, 1.4, 1.4);
    // the open collar
    g.fillStyle = COL.skin; g.beginPath(); g.moveTo(-0.5, -15); g.lineTo(3.5, -15); g.lineTo(1.5, -11.5); g.fill();
    g.fillStyle = COL.tunicL; g.beginPath(); g.moveTo(-1.2, -15.2); g.lineTo(-0.3, -15.2); g.lineTo(1.5, -11.3); g.lineTo(1.0, -11); g.fill(); g.beginPath(); g.moveTo(3.3, -15.2); g.lineTo(4.2, -15.2); g.lineTo(1.9, -11); g.lineTo(1.5, -11.3); g.fill();
    // belt, buckle and a pouch
    g.fillStyle = leatherD; g.fillRect(-4.6, -2.4, 9.2, 2.7); g.fillStyle = COL.belt; g.fillRect(-4.6, -2.1, 9.2, 2.0); g.fillStyle = leatherL; g.fillRect(-4.6, -2.1, 9.2, 0.4);
    g.fillStyle = COL.goldD; g.fillRect(0.8, -2.6, 2.9, 3.0); g.fillStyle = COL.gold; g.fillRect(1.2, -2.2, 2.1, 2.2); g.fillStyle = leatherD; g.fillRect(1.9, -1.5, 0.7, 0.8);
    g.fillStyle = leatherD; g.fillRect(-4.6, 0.2, 3.6, 3.6); g.fillStyle = leather; g.fillRect(-4.2, 0.2, 3.2, 3.2); g.fillStyle = leatherL; g.fillRect(-4.2, 0.2, 3.2, 0.9); g.fillStyle = COL.gold; g.fillRect(-2.9, 1.0, 0.7, 0.7);
    // scarf knot at the neck (the tail is drawn in the world so it can trail)
    g.fillStyle = COL.goldD; g.beginPath(); g.moveTo(-4.2, -17.2); g.lineTo(5.2, -17.2); g.lineTo(5.4, -14); g.lineTo(-4.4, -14); g.fill();
    g.fillStyle = COL.gold; g.beginPath(); g.moveTo(-4.2, -17.2); g.lineTo(5.2, -17.2); g.lineTo(5.3, -15.2); g.lineTo(-4.3, -15.2); g.fill();
    g.strokeStyle = COL.goldD; g.lineWidth = 0.4; g.beginPath(); g.moveTo(-2, -17); g.lineTo(-1.4, -15.4); g.moveTo(1.2, -17); g.lineTo(1.6, -15.4); g.stroke();
    // head
    const hy = -28;
    const tail = S.cloak * 3 + Math.sin(t * 0.2) * S.cloak;
    // the braid, plaited, swinging behind her; tied with a ribbon whose ends fly
    let bx = 0, by = 0;
    for (let i = 0; i < 6; i++) { bx = -6.8 - i * 1.6 - tail * 0.2 * i; by = hy + 3 + i * 2.3 + S.lift * 0.22 * i - tail * 0.26 * i; g.fillStyle = i % 2 ? COL.hairD : COL.hair; g.beginPath(); g.ellipse(bx, by, 2.3 - i * 0.2, 1.9 - i * 0.14, 0.6, 0, 6.3); g.fill(); g.fillStyle = 'rgba(255,200,150,0.5)'; g.fillRect(bx - 0.2, by - 1.2 + i * 0.1, 0.9, 0.5); }
    g.fillStyle = COL.gold; g.fillRect(bx - 1.6, by + 0.8, 3.2, 1.2); g.strokeStyle = COL.gold; g.lineWidth = 0.7; g.beginPath(); g.moveTo(bx - 1, by + 2); g.quadraticCurveTo(bx - 3 - tail * 0.3, by + 4, bx - 3.5 - tail * 0.5, by + 6.5 - tail * 0.3); g.moveTo(bx + 0.6, by + 2); g.quadraticCurveTo(bx - 0.6 - tail * 0.2, by + 4.6, bx - 0.8 - tail * 0.4, by + 7 - tail * 0.2); g.stroke();
    // the neck, then the head: a soft jaw, a small chin
    g.fillStyle = '#e2b89c'; g.fillRect(-0.7, hy + 9.6, 3.4, 4.2); g.fillStyle = COL.skin; g.fillRect(0.6, hy + 9.6, 2.1, 4.2);
    g.fillStyle = COL.skin; g.beginPath(); g.moveTo(-3, hy + 0.5); g.quadraticCurveTo(2, hy - 0.8, 6.4, hy + 1); g.lineTo(6.9, hy + 5.6); g.quadraticCurveTo(6.6, hy + 9.4, 4.4, hy + 10.8); g.quadraticCurveTo(1.6, hy + 11.6, -1, hy + 10.2); g.lineTo(-3.6, hy + 7.6); g.fill();
    g.fillStyle = '#e2b89c'; g.beginPath(); g.moveTo(-3.6, hy + 7.4); g.lineTo(-1, hy + 10.2); g.quadraticCurveTo(1.6, hy + 11.6, 4.4, hy + 10.8); g.lineTo(5.2, hy + 9.6); g.quadraticCurveTo(1.6, hy + 10.2, -1.6, hy + 7.6); g.fill();   // shade under the jaw
    g.fillStyle = '#e8c0a4'; g.beginPath(); g.ellipse(-2.3, hy + 5.4, 1.2, 1.8, 0, 0, 6.3); g.fill(); g.fillStyle = '#c89a80'; g.fillRect(-2.5, hy + 4.8, 0.7, 1.4);   // an ear (round)
    if (!mortal) { g.fillStyle = '#ffe9a8'; for (const [fx2, fy2] of [[2.2, 7.0], [3.4, 7.7], [4.6, 7.2], [2.9, 8.5], [4.0, 8.6]]) g.fillRect(fx2, hy + fy2, 0.55, 0.55); g.globalAlpha = 0.2 + 0.14 * Math.sin(t * 0.05); g.fillRect(1.8, hy + 6.6, 3.8, 2.8); g.globalAlpha = 1; }  // her freckles shine: she is Starborn
    // hair: a full crown swept back, a fringe over the brow, strands that catch the sky
    g.fillStyle = COL.hair; g.beginPath(); g.moveTo(-5.5, hy + 7); g.quadraticCurveTo(-7.5, hy - 2, -2, hy - 4); g.quadraticCurveTo(4, hy - 5, 7.5, hy - 1); g.lineTo(7.2, hy + 2.2); g.lineTo(4.5, hy + 0.6); g.lineTo(1.5, hy + 2.6); g.lineTo(-1.5, hy + 1); g.lineTo(-3.2, hy + 4); g.lineTo(-3.4, hy + 8); g.fill();
    g.fillStyle = COL.hairD; g.beginPath(); g.moveTo(-5.5, hy + 7); g.quadraticCurveTo(-6.5, hy + 2, -4, hy - 1); g.lineTo(-3, hy + 7.5); g.fill();
    g.strokeStyle = '#f7a878'; g.lineWidth = 0.6; g.beginPath(); g.moveTo(-2, hy - 2.6); g.quadraticCurveTo(2.5, hy - 3.8, 6, hy - 0.8); g.moveTo(-3.4, hy - 0.6); g.quadraticCurveTo(0, hy - 2.6, 3.6, hy - 1.6); g.stroke();
    g.strokeStyle = COL.hairD; g.lineWidth = 0.45; g.beginPath(); g.moveTo(-4.4, hy + 1); g.quadraticCurveTo(-2, hy - 2, 2, hy - 3.2); g.moveTo(5.2, hy + 0.9); g.lineTo(6.6, hy + 1.6); g.stroke();
    g.strokeStyle = COL.hair; g.lineWidth = 0.7; g.beginPath(); g.moveTo(6.6, hy + 1.2); g.quadraticCurveTo(7.6, hy + 3.4, 6.9, hy + 5.4); g.stroke();   // a loose strand at her temple
    if (o.face) {
      g.strokeStyle = COL.hairD; g.lineWidth = 0.7; g.beginPath(); g.moveTo(3.0, hy + 3.6); g.quadraticCurveTo(4.6, hy + 2.9, 6.2, hy + 3.5); g.stroke();                                    // brow
      if (o.blink) { g.strokeStyle = '#7a5a48'; g.lineWidth = 0.6; g.beginPath(); g.moveTo(3.4, hy + 5.6); g.quadraticCurveTo(4.8, hy + 6.2, 6.2, hy + 5.5); g.stroke(); }
      else {
        g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(4.8, hy + 5.5, 1.6, 1.25, 0, 0, 6.3); g.fill();
        g.fillStyle = mortal ? '#4a6a3a' : '#2f8f7a'; g.beginPath(); g.arc(5.2, hy + 5.5, 1.1, 0, 6.3); g.fill();
        g.fillStyle = '#12101e'; g.beginPath(); g.arc(5.4, hy + 5.5, 0.55, 0, 6.3); g.fill(); g.fillStyle = '#ffffff'; g.fillRect(5.5, hy + 4.8, 0.5, 0.5);
        g.strokeStyle = '#3a2418'; g.lineWidth = 0.5; g.beginPath(); g.moveTo(3.1, hy + 5.0); g.quadraticCurveTo(4.8, hy + 3.9, 6.5, hy + 4.9); g.stroke();                                 // the lash line
      }
      g.fillStyle = '#e2b89c'; g.beginPath(); g.moveTo(6.9, hy + 5.8); g.lineTo(7.7, hy + 7.4); g.lineTo(6.6, hy + 7.7); g.fill();                                                           // nose
      g.fillStyle = '#c8806a'; g.fillRect(4.7, hy + 8.9, 1.9, 0.5); g.fillStyle = '#d99a84'; g.fillRect(4.9, hy + 9.4, 1.4, 0.4);                                                         // mouth
      g.globalAlpha = 0.28; g.fillStyle = '#ff7a8a'; g.beginPath(); g.ellipse(3.2, hy + 7.6, 1.4, 0.9, 0, 0, 6.3); g.fill(); g.globalAlpha = 1;                                           // a little colour in the cheek
    }
    // front arm, its bracer, its dagger, and anything in the hand; then the shoulder
    limb2(g, 1.5, -13, S.armF[0], S.armF[1], 6.5, 6.5, 4, COL.tunic, COL.tunic, gg => { bracer(gg); fist(gg, COL.skin); const h = o.hand || (o.blades ? dagger : null); if (h) { gg.rotate(S.grip * 2.75); h(gg); } });
    if (!mortal) {   // a pauldron of star-steel on her leading shoulder
      g.fillStyle = steelD; g.beginPath(); g.ellipse(1.6, -13.4, 3.5, 2.7, -0.2, 0, 6.3); g.fill(); g.fillStyle = steel; g.beginPath(); g.ellipse(1.9, -13.8, 2.9, 2.1, -0.2, 0, 6.3); g.fill();
      g.fillStyle = steelL; g.beginPath(); g.ellipse(2.6, -14.5, 1.3, 0.6, -0.2, 0, 6.3); g.fill(); g.fillStyle = COL.gold; g.fillRect(1.2, -12.3, 1.6, 0.5);
    } else { g.fillStyle = COL.tunicL; g.beginPath(); g.ellipse(1.8, -13.6, 2.4, 1.6, -0.2, 0, 6.3); g.fill(); }
    g.restore();
    g.restore();
  }

  // ---------------------------------------------------------------- Wren as a figure with depth (body3.js)
  // Compact and forward-weighted: a hunter. Below, leather and green wool. Starborn, dusk blue with star-steel
  // at her shoulder, wrists and knees, and a cloak like a piece of the night.
  function wrenFigure(mortal) {
    const steel = '#8f96c0', steelL = '#dfe4f8', leather = '#6a4430', leatherL = '#a87a52';
    const C = mortal ? MORTAL : LIT;
    return {
      K: { thigh: 9, shin: 9, torso: 13.4, neck: 1.5, headR: 5.0, upper: 6.4, fore: 6.3, hipW: 2.3, shW: 4.1, legR: [2.6, 2.05, 1.45], armR: [1.8, 1.5, 1.2], pelvisR: 4.0, waistR: 3.2, chestR: 4.3, neckR: 1.35, boot: 0.62, foot: 4.0, armOut: 0.16 },
      pal: { skin: COL.skin, top: C.tunic, hips: C.tunicD, legs: COL.legs, boots: leather, hair: COL.hair, eye: mortal ? '#4a6a3a' : '#2f8f7a', sleeve: C.tunic, fore: mortal ? leather : steel, brow: COL.hairD, lips: '#c8806a' },
      skirt: { top: 2.6, len: 5.4, r0: 4.0, r1: 5.7, col: C.tunic, hem: COL.gold }, belt: '#5a3e2a', bootBand: leatherL, wristBand: mortal ? leatherL : steelL,
      knee: mortal ? null : steel, pauldron: !mortal, pauldronCol: steel, freckles: true, browW: 0.7,
      hair: [], eyeScale: 1.28, lashes: true,
      // Her hair, drawn by hand: a full copper crown swept back from the brow, a fringe of three locks that falls
      // over it, a loose strand at the temple, and behind, the braid. The colour is the most saturated thing on screen
      // after the Stardust: she is meant to be found at a glance.
      hairBack(g, J) {
        const on = J.onHead, t = J.t, S = J.S, sw = (S.cloak || 0) * 3 + Math.sin(t * 0.06) * 0.6 + (S.lift || 0) * 0.3;
        const n0 = on(2.75, 0.25, 1.02), dirx = n0[0] - J.Hc[0] < 0 ? -1 : 1;     // the nape, and which way is behind her on screen
        // the braid: plaits alternating left and right down a curve that swings out behind her
        const P0 = n0, P1 = [n0[0] + dirx * (2.5 + sw), n0[1] + 6], P2 = [n0[0] + dirx * (4 + sw * 2.2), n0[1] + 13 - sw * 1.2];
        const at = u => [(1 - u) * (1 - u) * P0[0] + 2 * u * (1 - u) * P1[0] + u * u * P2[0], (1 - u) * (1 - u) * P0[1] + 2 * u * (1 - u) * P1[1] + u * u * P2[1]];
        for (let i = 0; i < 7; i++) { const u0 = i / 7, u1 = (i + 1) / 7, a = at(u0), b = at(u1), wdt = 2.1 - i * 0.18, side = i % 2 ? 1 : -1;
          SH.body3.cel(g, (ox, oy) => { g.moveTo(a[0] + ox, a[1] + oy); g.quadraticCurveTo((a[0] + b[0]) / 2 + side * wdt + ox, (a[1] + b[1]) / 2 + oy, b[0] + ox, b[1] + oy); g.quadraticCurveTo((a[0] + b[0]) / 2 - side * wdt * 0.6 + ox, (a[1] + b[1]) / 2 + oy, a[0] + ox, a[1] + oy); g.closePath(); }, i % 2 ? COL.hairD : COL.hair, wdt); }
        const e = at(1); g.fillStyle = COL.gold; g.beginPath(); g.ellipse(e[0], e[1] + 0.6, 1.1, 0.8, 0, 0, 6.3); g.fill();
        g.strokeStyle = COL.gold; g.lineWidth = 0.6; g.beginPath(); g.moveTo(e[0], e[1] + 1); g.quadraticCurveTo(e[0] + dirx * 1.5, e[1] + 3, e[0] + dirx * (2 + sw * 0.4), e[1] + 4.5); g.moveTo(e[0], e[1] + 1); g.quadraticCurveTo(e[0] - dirx * 0.2, e[1] + 3.4, e[0] + dirx * 0.4, e[1] + 5); g.stroke();   // the ribbon, its ends flying
        // the mass at the back of the head, behind the skull
        SH.body3.cel(g, (ox, oy) => { const a = on(2.0, -1.0, 1.14), b = on(2.9, -0.2, 1.16), c = on(2.7, 0.45, 1.05), d = on(1.6, 0.2, 1.02), m = on(2.5, -0.55, 1.35);
          g.moveTo(a[0] + ox, a[1] + oy); g.quadraticCurveTo(m[0] + ox, m[1] + oy, b[0] + ox, b[1] + oy); g.quadraticCurveTo(c[0] + ox + dirx * 0.8, c[1] + oy, c[0] + ox, c[1] + oy); g.lineTo(d[0] + ox, d[1] + oy); g.closePath(); }, COL.hairD, J.K.headR);
      },
      hairFront(g, J) {
        const on = J.onHead, R = J.K.headR;
        // the crown: from the far temple over the top and back to the nape, with the hairline across the brow
        const pts = [on(-1.45, -0.05, 1.04), on(-1.2, -0.75, 1.13), on(-0.2, -1.32, 1.17), on(1.0, -1.2, 1.17), on(2.2, -0.75, 1.15), on(2.65, 0.15, 1.08), on(2.1, 0.42, 1.03), on(1.62, 0.06, 1.0),
          on(1.35, -0.42, 1.02), on(0.95, -0.36, 1.03), on(0.6, -0.5, 1.03), on(0.32, -0.26, 1.04), on(0.05, -0.5, 1.03), on(-0.3, -0.3, 1.04), on(-0.55, -0.55, 1.03), on(-1.0, -0.42, 1.02)];
        const shape = (ox, oy) => { g.moveTo(pts[0][0] + ox, pts[0][1] + oy); for (let i = 1; i <= pts.length; i++) { const p = pts[i - 1], q = pts[i % pts.length]; g.quadraticCurveTo(p[0] + ox, p[1] + oy, (p[0] + q[0]) / 2 + ox, (p[1] + q[1]) / 2 + oy); } g.closePath(); };
        SH.body3.cel(g, shape, COL.hair, R * 0.9, { ink: '#5a1e0e', inkW: 0.5 });
        // strands: a few lighter lines that follow the sweep back, and a sheen across the crown
        g.save(); g.beginPath(); shape(0, 0); g.clip();
        g.strokeStyle = '#f7a878'; g.lineWidth = 0.45; g.lineCap = 'round';
        for (const [a0, a1, p0, p1] of [[0.1, 1.9, -1.05, -0.7], [-0.6, 1.4, -0.85, -0.55], [0.6, 2.3, -0.75, -0.2], [-0.9, 0.7, -0.6, -1.15]]) { const A = on(a0, p0, 1.1), M = on((a0 + a1) / 2, Math.min(p0, p1) - 0.25, 1.14), B = on(a1, p1, 1.1); g.beginPath(); g.moveTo(A[0], A[1]); g.quadraticCurveTo(M[0], M[1], B[0], B[1]); g.stroke(); }
        g.strokeStyle = 'rgba(255,214,170,0.55)'; g.lineWidth = 0.9; const s0 = on(-0.6, -1.0, 1.12), s1 = on(0.6, -1.12, 1.14), s2 = on(1.5, -0.85, 1.14); g.beginPath(); g.moveTo(s0[0], s0[1]); g.quadraticCurveTo(s1[0], s1[1], s2[0], s2[1]); g.stroke();
        g.restore();
        // a loose strand at her temple
        const t0 = on(1.25, -0.45, 1.03), t1 = on(1.0, 0.25, 1.06), t2 = on(1.12, 0.55, 1.08); g.strokeStyle = COL.hair; g.lineWidth = 0.55; g.beginPath(); g.moveTo(t0[0], t0[1]); g.quadraticCurveTo(t1[0], t1[1], t2[0], t2[1]); g.stroke();
      },
      extra(bd, J, o) {
        const S = J.S, t = J.t, up = J.up, fl = S.cloak || 0, lf = S.lift || 0, add = SH.body3.add, mul = SH.body3.mul, wav = Math.sin(t * 0.25) * fl * 2;
        // the cloak: hung from both shoulders, falling behind her, lifting when she moves
        const top = add(J.chest, [-2.2, 0.6, 0]), q = sgn => bd.P(add(top, mul(J.side, sgn * 3.9))), b = sgn => bd.P(add(top, [-(3.5 + fl * 9), 17 + lf - fl * 9 + wav * (sgn > 0 ? 1 : 0.6), sgn * (4.6 + fl * 1.5)]));
        const a1 = q(1), a2 = q(-1), b1 = b(1), b2 = b(-1), mid = bd.P(add(top, [-(5 + fl * 10), 19 + lf - fl * 9 + wav, 0]));
        bd.fn(Math.min(a1[2], a2[2], b1[2], b2[2]) - 2.5, g => {
          const gr = g.createLinearGradient(a1[0], a1[1], mid[0], mid[1]); gr.addColorStop(0, C.cloakL); gr.addColorStop(0.3, C.cloak); gr.addColorStop(1, C.cloakD);
          g.fillStyle = gr; g.beginPath(); g.moveTo(a1[0], a1[1]); g.quadraticCurveTo(b1[0] + 1.5, (a1[1] + b1[1]) / 2, b1[0], b1[1]); g.quadraticCurveTo(mid[0], mid[1] + 1.2, b2[0], b2[1]); g.quadraticCurveTo(b2[0] + 1.5, (a2[1] + b2[1]) / 2, a2[0], a2[1]); g.closePath(); g.fill();
          g.strokeStyle = 'rgba(10,8,24,0.5)'; g.lineWidth = 0.4; g.stroke();
          g.strokeStyle = C.cloakD; g.lineWidth = 0.5; g.beginPath(); g.moveTo((a1[0] + a2[0]) / 2, a1[1] + 1); g.quadraticCurveTo(mid[0] + 2, (a1[1] + mid[1]) / 2, mid[0], mid[1]); g.stroke();   // a fold down the middle
          g.strokeStyle = mortal ? '#6a7ac0' : '#c8b8ff'; g.lineWidth = 0.7; g.beginPath(); g.moveTo(b1[0], b1[1]); g.quadraticCurveTo(mid[0], mid[1] + 1.2, b2[0], b2[1]); g.stroke();                    // the hem
          if (!mortal) for (let i = 0; i < 8; i++) { const u = 0.15 + (i % 4) * 0.22, v = 0.2 + ((i * 5) % 7) / 9, tw2 = 0.4 + 0.6 * Math.abs(Math.sin(t * 0.05 + i * 1.9)); const x0 = a1[0] + (a2[0] - a1[0]) * v, x1 = b1[0] + (b2[0] - b1[0]) * v, y0 = a1[1] + (a2[1] - a1[1]) * v, y1 = b1[1] + (b2[1] - b1[1]) * v; g.globalAlpha = tw2; g.fillStyle = i % 2 ? '#fff6d8' : '#c8b8ff'; const sx = x0 + (x1 - x0) * u, sy = y0 + (y1 - y0) * u; g.fillRect(sx, sy, 0.7, 0.7); if (i % 3 === 0) { g.fillRect(sx - 0.6, sy + 0.2, 1.9, 0.3); g.fillRect(sx + 0.2, sy - 0.6, 0.3, 1.9); } }
          g.globalAlpha = 1;
        });
        // the scarf at her throat, and the strap across her chest
        bd.ball(add(J.chest, add(mul(up, 0.6), [1.2, 0, 0])), 2.5, COL.gold, { ry: 1.7, bias: 0.6 });
        // the braid: a rope of knots from the back of her head, swinging behind; a ribbon on its end
        const tail = fl * 3 + Math.sin(t * 0.2) * fl, root = add(J.hc, [-4.4, 0.8, 0.6]);
        for (let i = 0; i < 6; i++) bd.ball(add(root, [-i * 1.5 - tail * 0.2 * i, i * 2.25 + lf * 0.22 * i - tail * 0.26 * i, 0.4 - i * 0.1]), 2.1 - i * 0.2, i % 2 ? COL.hairD : COL.hair, { bias: -0.2 });
        bd.ball(add(root, [-7.6 - tail * 1.1, 13.3 + lf * 1.2 - tail * 1.5, 0]), 1.2, COL.gold, { bias: -0.2 });
      },
    };
  }
  let WF = { m: null, s: null };
  W.figure = mortal => mortal ? (WF.m || (WF.m = wrenFigure(true))) : (WF.s || (WF.s = wrenFigure(false)));   // for scenes and conversations
  function figure3(g, p, S, o, name) {
    const mortal = SH.game.mortal; Object.assign(COL, mortal ? MORTAL : LIT);
    const F = mortal ? (WF.m || (WF.m = wrenFigure(true))) : (WF.s || (WF.s = wrenFigure(false)));
    const held = (gg, ang) => { gg.rotate(ang - Math.PI / 2 + (S.grip || 0) * 2.75); dagger(gg); };
    const opt = { yaw: o.yaw, twist: S.twist, headYaw: S.hyaw, t: p.anim.t, blink: o.blink, freckles: !mortal, look: 0.15 };
    if (o.bow) {
      // THE BOW: its limbs stand upright and its belly faces the way she faces, whatever her arm is doing. At rest it
      // is carried upright at her side; raised, it tilts with her aim. (It used to turn with her forearm, which laid
      // it flat across her body when her arm hung down.)
      opt.itemN = (gg) => { gg.rotate(-Math.PI / 2 - (name === 'bow' ? (p.aim || 0) : -0.12)); o.bow(gg); };
    } else if (o.hand) opt.itemN = (gg, ang) => { gg.rotate(ang - Math.PI / 2); o.hand(gg); };
    else if (o.blades) { opt.itemN = held; opt.itemF = held; }
    SH.body3.draw(g, F, S, opt);
  }

  function fireHand(size) { return g => { g.fillStyle = 'rgba(255,150,60,0.45)'; g.fillRect(-size, 0, size * 2, size * 2); g.fillStyle = '#ff8a3a'; g.fillRect(-size * 0.6, size * 0.3, size * 1.2, size * 1.2); g.fillStyle = '#ffe08a'; g.fillRect(-size * 0.25, size * 0.5, size * 0.6, size * 0.8); }; }
  function bowHand(pull) { return g => {
    const star = !SH.game.mortal && SH.game.can('fbow'), wood = star ? '#2a2440' : '#8a5a2a', woodL = star ? '#5a4f8a' : '#b8854a', tip = star ? '#dfe4f8' : '#e8d8b0';
    // a recurve: two limbs that bend toward her and flick away at the tips, thicker at the grip
    for (const sd of [-1, 1]) {
      g.strokeStyle = wood; g.lineCap = 'round'; g.lineWidth = 2.1; g.beginPath(); g.moveTo(sd * 1.5, 3.6); g.quadraticCurveTo(sd * 7.5, 3.4, sd * 10, -2.6); g.stroke();
      g.lineWidth = 1.3; g.beginPath(); g.moveTo(sd * 10, -2.6); g.quadraticCurveTo(sd * 10.9, -4.6, sd * 12.2, -4.2); g.stroke();
      g.strokeStyle = woodL; g.lineWidth = 0.5; g.beginPath(); g.moveTo(sd * 2, 3.0); g.quadraticCurveTo(sd * 7.2, 2.8, sd * 9.6, -2.4); g.stroke();
      g.fillStyle = tip; g.fillRect(sd * 12.2 - 0.6, -4.9, 1.2, 1.2);
    }
    g.fillStyle = star ? '#8a7ad0' : '#5a3e2a'; g.fillRect(-1.6, 2.5, 3.2, 2.2); g.fillStyle = COL.gold; g.fillRect(-1.6, 2.5, 3.2, 0.5);   // the grip
    const sy = pull ? -9.5 : -4.2;
    g.strokeStyle = star ? '#dfe6ff' : '#e8e0c8'; g.lineWidth = 0.5; g.beginPath(); g.moveTo(12.2, -4.2); g.lineTo(0, sy); g.lineTo(-12.2, -4.2); g.stroke();
    if (pull) {   // an arrow on the string
      g.fillStyle = '#6a4a2a'; g.fillRect(-0.4, sy, 0.8, 15); g.fillStyle = star ? '#fff6d8' : '#c8d0e0'; g.beginPath(); g.moveTo(-1.3, sy + 14); g.lineTo(0, sy + 18); g.lineTo(1.3, sy + 14); g.fill();
      g.fillStyle = '#e8e0c8'; g.fillRect(-1.1, sy + 0.6, 2.2, 1.8);
      if (star) { g.globalAlpha = 0.5; g.fillStyle = '#b9a8ff'; g.fillRect(-2.2, sy + 13, 4.4, 5.5); g.globalAlpha = 1; }
    }
  }; }

  // ---------------------------------------------------------------- the public draw
  W.draw = function (ctx, p, opt) {
    ensure();
    const gh = opt.ghost;
    if (!gh && p.hidden) return;
    let x = gh ? gh.x : p.x, y = gh ? gh.y : p.y; const f = gh ? gh.facing : p.facing;
    const name = gh ? gh.pose : W.poseOf(p);
    let S = buildPose(p, name, !!gh);
    const a = p.anim;
    if (!gh) {
      // ease from the last pose into this one, so she never snaps between standing, running, jumping and striking
      if (a.pose && a.poseF === f) {
        if (a.poseT === a.t) S = a.pose;
        else if (a.t - a.poseT <= 2) S = mix(a.pose, S, name === 'swing' ? 0.75 : name === 'dash' || name === 'hurt' ? 0.6 : name === 'run' ? 0.45 : 0.3);
      }
      a.pose = S; a.poseT = a.t; a.poseF = f;
      // the world is drawn on whole pixels; she is drawn exactly where she is, so she glides instead of ticking
      const cam = SH.game.world && SH.game.world.cam;
      if (cam) { x += Math.round(cam.x) - cam.x; y += Math.round(cam.y) - cam.y; }
    }

    if (!gh) {
      // the scarf's tail trails in the world
      // one tapered ribbon, inked, lifting behind her
      const L = p.scarf, n = L.length, side = [];
      for (let i = 0; i < n; i++) { const q0 = L[Math.max(0, i - 1)], q1 = L[Math.min(n - 1, i + 1)], dx = q1.x - q0.x, dy = q1.y - q0.y, d = Math.hypot(dx, dy) || 1, wd = 2.4 * (1 - i / n) + 0.4; side.push([-dy / d * wd, dx / d * wd]); }
      ctx.beginPath(); ctx.moveTo(L[0].x + side[0][0], L[0].y + side[0][1]); for (let i = 1; i < n; i++) ctx.lineTo(L[i].x + side[i][0], L[i].y + side[i][1]); for (let i = n - 1; i >= 0; i--) ctx.lineTo(L[i].x - side[i][0], L[i].y - side[i][1]); ctx.closePath();
      ctx.fillStyle = COL.gold; ctx.fill(); ctx.strokeStyle = '#7a4a14'; ctx.lineWidth = 0.6; ctx.lineJoin = 'round'; ctx.stroke();
    }

    // draw the figure onto its own small canvas, then stamp a dark outline and the figure into the world
    const g = cv.getContext('2d');
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height);
    let sx = S.sx, sy = S.sy;
    if (!gh && a.land > 0) { const k = a.squash * (a.land / 8); sx = 1 + k * 0.22; sy = 1 - k * 0.2; }
    g.scale(SS, SS); g.translate(OX, OY); g.scale(sx, sy);
    const bowMode = SH.game.can('bow') && !SH.game.can('daggers');
    const o = { face: true, blink: name === 'idle' && a.t % 230 < 7, blades: !bowMode && name !== 'cast' && name !== 'charge' };
    if (bowMode || (name === 'bow' && SH.game.can('fbow'))) o.bow = bowHand(name === 'bow' && p.bowT > 8);
    if (name === 'cast') o.hand = fireHand(5);
    if (name === 'charge') o.hand = fireHand(3 + Math.min(6, p.chargeT / 6));
    // turning: she comes round through the front, not by flipping like a card
    let yawT = S.yaw != null ? S.yaw : 0.52;
    if (!gh) { if (a.fa == null || name === 'dash' || name === 'swing') a.fa = f; a.fa += (f - a.fa) * 0.34; if (Math.abs(f - a.fa) < 0.04) a.fa = f; const turn = 1 - Math.abs(a.fa); yawT += (Math.PI / 2 - yawT) * turn; a.drawF = a.fa >= 0 ? 1 : -1; }
    o.yaw = yawT;
    figure3(g, p, S, o, name);
    const m = mask.getContext('2d');
    m.globalCompositeOperation = 'source-over'; m.clearRect(0, 0, mask.width, mask.height); m.drawImage(cv, 0, 0);
    m.globalCompositeOperation = 'source-in';
    m.fillStyle = gh ? '#8cdcff' : p.hitFlash > 0 ? '#ffffff' : '#0a0818'; m.fillRect(0, 0, mask.width, mask.height);

    ctx.save();
    if (gh) ctx.translate(Math.round(x), Math.round(y)); else ctx.translate(x, y);
    ctx.imageSmoothingEnabled = true;
    ctx.scale(gh ? f : (a.drawF || f), 1);
    if (!gh) ctx.scale(1.1, 1.1);   // the protagonist is drawn a little larger than the world around her
    if (!gh && p.invuln > 0 && p.stun <= 0) ctx.globalAlpha = 0.5 + 0.4 * Math.abs(Math.sin(p.invuln * 0.3));   // safe after a hit: she shimmers, she does not vanish
    if (gh) { ctx.globalAlpha = 0.4 * gh.life / gh.max; ctx.drawImage(mask, -OX, -OY, 128, 116); }
    else {
      const ow = 0.75;   // a fine dark outline all the way round, so she reads on any ground
      // the outline and the figure are put together at her own fine size, then laid into the world in one go
      const og = outc.getContext('2d'), d = Math.round(ow * SS), dd = Math.round(ow * SS * 0.7); og.clearRect(0, 0, outc.width, outc.height);
      for (const [dx, dy] of [[d, 0], [-d, 0], [0, d], [0, -d], [dd, dd], [-dd, dd], [dd, -dd], [-dd, -dd]]) og.drawImage(mask, dx, dy);
      og.drawImage(cv, 0, 0);
      ctx.drawImage(outc, -OX, -OY, 128, 116);
      ctx.globalAlpha = 1;
      if (p.swing && p.swing.f <= p.swing.def.frames) slash(ctx, p.swing);
    }
    ctx.restore(); ctx.imageSmoothingEnabled = false;
  };

  // ---------------------------------------------------------------- slash crescents
  // A crescent is a tapered arc: thick in the middle, pointed at both ends, swept from a0 to a1.
  function crescent(ctx, cx, cy, R, a0, a1, u0, u1, thick, alpha, core) {
    if (u1 - u0 < 0.02 || alpha <= 0) return;
    const N = 12, pts = [];
    for (let i = 0; i <= N; i++) { const u = u0 + (u1 - u0) * i / N, ang = a0 + (a1 - a0) * u; pts.push([cx + Math.cos(ang) * R, cy + Math.sin(ang) * R]); }
    for (let i = N; i >= 0; i--) { const u = u0 + (u1 - u0) * i / N, ang = a0 + (a1 - a0) * u, r = R - thick * Math.sin(Math.PI * (i / N)); pts.push([cx + Math.cos(ang) * r, cy + Math.sin(ang) * r]); }
    ctx.globalAlpha = alpha;
    ctx.fillStyle = core; ctx.beginPath(); pts.forEach((q, i) => i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])); ctx.closePath(); ctx.fill();
    ctx.globalAlpha = 1;
  }
  const ARCS = {
    high: [{ cx: 3, cy: -26, R: 32, a0: -2.3, a1: 0.75, th: 11 }],
    low: [{ cx: 3, cy: -22, R: 32, a0: 1.35, a1: -1.6, th: 11 }],
    big: [{ cx: 4, cy: -24, R: 40, a0: -2.6, a1: 1.0, th: 14 }, { cx: 6, cy: -24, R: 36, a0: 1.5, a1: -2.0, th: 11 }],
    down: [{ cx: 0, cy: -8, R: 30, a0: 0.15, a1: Math.PI - 0.15, th: 11 }, { cx: 0, cy: -8, R: 24, a0: Math.PI - 0.3, a1: 0.3, th: 7 }],
    up: [{ cx: 4, cy: -28, R: 38, a0: 1.0, a1: -2.2, th: 13 }],
  };
  function slash(ctx, s) {
    const d = s.def, st = d.active[0], en = d.active[1];
    if (s.f < st) return;
    const k = Math.min(1, (s.f - st + 1) / Math.max(2, (en - st) * 0.6));     // the head of the cut races ahead
    const fade = s.f > en ? Math.max(0, 1 - (s.f - en) / 5) : 1;
    const tail = s.f > en ? Math.min(1, (s.f - en) / 4) : Math.max(0, k - 0.8);
    if (d.arc === 'thrust') {
      // one straight stroke, pulled fast: three bristle lines that run dry toward the hand
      const len = 26 + 34 * easeOut(k);
      for (let i = 0; i < 5; i++) { const yy = -28 + i * 2, dry = ((i * 37) % 11) / 11; ctx.globalAlpha = fade * (i === 2 ? 1 : 0.7); ctx.fillStyle = i === 1 && !SH.game.mortal ? '#b9a8ff' : '#fbf6e6'; ctx.fillRect(10 + dry * len * 0.5, yy, len * (1 - dry * 0.5) - Math.abs(i - 2) * 5, 1.6); }
      ctx.globalAlpha = fade; ctx.fillStyle = '#fffdf4'; ctx.beginPath(); ctx.ellipse(10 + len, -24, 5, 2.4, 0, 0, 6.3); ctx.fill();
      ctx.globalAlpha = 1; return;
    }
    // Her cuts are brush strokes (she is a painter, and in this world a mark is a name): loaded and solid where the
    // blade leads, dry and streaked where it has been. Bone-white paint; once she is Starborn, a line of dusk in it.
    const star = !SH.game.mortal;
    for (const A of ARCS[d.arc] || ARCS.high) {
      const N = 7, ccw = A.a1 < A.a0, ang = u => A.a0 + (A.a1 - A.a0) * u;
      ctx.lineCap = 'butt';
      for (let i = 0; i < N; i++) {
        const v = (i + 0.5) / N, edge = Math.abs(v - 0.5) * 2;                       // 0 in the middle of the brush, 1 at its edges
        const r = A.R - A.th * 0.85 * v, dry = ((i * 37) % 11) / 11;                 // each bristle runs dry at its own place
        const u0 = Math.min(k, tail + 0.10 + dry * 0.30 + edge * 0.12), u1 = Math.max(u0, k - edge * edge * 0.16);
        if (u1 - u0 < 0.02) continue;
        ctx.globalAlpha = fade * (0.55 + 0.45 * (1 - edge));
        ctx.strokeStyle = star && i === 2 ? '#b9a8ff' : i % 3 === 1 ? '#e4dccb' : '#fbf6e6'; ctx.lineWidth = A.th * 0.85 / N + 0.7;
        ctx.beginPath(); ctx.arc(A.cx, A.cy, r, ang(u0), ang(u1), ccw); ctx.stroke();
        if (dry > 0.5 && u0 - tail > 0.16) { ctx.globalAlpha = fade * 0.5; ctx.beginPath(); ctx.arc(A.cx, A.cy, r, ang(Math.max(tail, u0 - 0.16)), ang(u0 - 0.07), ccw); ctx.stroke(); }   // a skip, where the brush caught
      }
      // the loaded tip of the brush, where the blade is now
      if (s.f <= en) { const hx = A.cx + Math.cos(ang(k)) * (A.R - A.th * 0.42), hy = A.cy + Math.sin(ang(k)) * (A.R - A.th * 0.42); ctx.globalAlpha = fade; ctx.fillStyle = '#fffdf4'; ctx.beginPath(); ctx.ellipse(hx, hy, A.th * 0.5, A.th * 0.32, ang(k) + Math.PI / 2, 0, 6.3); ctx.fill(); }
      ctx.globalAlpha = 1;
    }
  }
})(window.SH = window.SH || {});

// Starhaven — the actor system (ART.md, "Character identity").
// One definition per character: their own skeleton (proportions), palette, costume layers and authored clips.
// Shared here: the clock, joint solving (feet stay planted), limb drawing, the outline, the turn.
// A character is identifiable by silhouette, by idle stance and by how they move, with no name on screen.
// Units are world pixels; the figure faces right with its feet at (0, 0); y is up-negative.
// Angles: 0 points down, negative swings forward, positive swings back (as in wren.js).
(function (SH) {
  const A = SH.actors = { defs: {} };
  let SS = 2; const CW = 120, CH = 104, OX = 60, OY = 92;      // each actor is drawn finer than the world, then laid in
  let cv = null, mask = null, outc = null; const sets = {};
  // how fine: enough for wherever they are drawn (a scene is drawn far larger than the world)
  function ensure(k) {
    SS = Math.max(2, Math.min(3, Math.ceil((k || 2) - 0.25)));   // a scene draws people at up to 3x: sharper costs more than a phone can spare
    const s = sets[SS] || (sets[SS] = (() => { const mk = () => { const c = document.createElement('canvas'); c.width = CW * SS; c.height = CH * SS; return c; }; return [mk(), mk(), mk()]; })());
    cv = s[0]; mask = s[1]; outc = s[2];
  }
  const shade = (c, k) => SH.shade(c, k);
  const ease = k => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); };
  // a behaviour that comes round every `period` frames and lasts `len`: returns 0..1..0, eased in and out
  const beat = (t, period, len, off) => { const u = ((t + (off || 0)) % period + period) % period; return u > len ? 0 : ease(Math.min(1, Math.min(u, len - u) / (len * 0.28))); };
  const mixN = (a, b, k) => a + (b - a) * k;
  const mixA = (a, b, k) => [mixN(a[0], b[0], k), mixN(a[1], b[1], k)];
  function mixPose(P, Q, k) { const o = {}; for (const key in P) { const a = P[key], b = Q[key] !== undefined ? Q[key] : a; o[key] = Array.isArray(a) ? mixA(a, b, k) : mixN(a, b, k); } return o; }
  const BASE = { hipX: 0, hipY: 0, lean: 0, head: 0, breath: 0, footF: [3, 0], footB: [-3, 0], armF: [0, 0], armB: [0, 0], mouth: 0, blink: 0 };
  const P = o => Object.assign({}, BASE, o);

  // ---- shared drawing
  function seg(g, len, w, w2, col) {
    g.fillStyle = col; g.beginPath(); g.moveTo(-w / 2, 0); g.lineTo(w / 2, 0); g.lineTo(w2 / 2, len); g.lineTo(-w2 / 2, len); g.fill();
    g.fillStyle = 'rgba(10,8,30,0.24)'; g.beginPath(); g.moveTo(-w / 2, 0); g.lineTo(-w / 2 + w * 0.32, 0); g.lineTo(-w2 / 2 + w2 * 0.32, len); g.lineTo(-w2 / 2, len); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.13)'; g.beginPath(); g.moveTo(w / 2 - w * 0.2, 0); g.lineTo(w / 2, 0); g.lineTo(w2 / 2, len); g.lineTo(w2 / 2 - w2 * 0.2, len); g.fill();
  }
  // a two-bone limb by angles; `end` draws the hand or foot at its tip, `mid` draws at the joint
  function limb(g, x, y, a1, a2, l1, l2, w, c1, c2, end, mid) {
    g.save(); g.translate(x, y); g.rotate(a1);
    g.fillStyle = c1; g.beginPath(); g.arc(0, 0.3, w / 2, 0, 6.3); g.fill();
    seg(g, l1, w, w * 0.84, c1);
    g.translate(0, l1 - 0.5); g.fillStyle = c1; g.beginPath(); g.arc(0, 0, w * 0.42, 0, 6.3); g.fill();
    if (mid) mid(g);
    g.rotate(a2); seg(g, l2, w * 0.82, w * 0.64, c2);
    if (end) { g.translate(0, l2); end(g); }
    g.restore();
  }
  // solve a leg so the foot lands where the clip put it: the feet never slide
  function legIK(hx, hy, fx, fy, l1, l2) {
    const dx = fx - hx, dy = fy - hy, d = Math.max(1, Math.min(l1 + l2 - 0.05, Math.hypot(dx, dy)));
    const base = Math.atan2(-dx, dy), A1 = Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d)))), B = Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + l2 * l2 - d * d) / (2 * l1 * l2))));
    return [base - A1, Math.PI - B];
  }
  // a face in profile: eye, brow, nose, mouth; shared so everyone belongs to one world, placed per head
  function face(g, o) {
    const { x, y, skin, eye, brow, blink, mouth, lash } = o, sk2 = shade(skin, 0.82);
    g.fillStyle = sk2; g.beginPath(); g.moveTo(x + 2.6, y + 0.6); g.lineTo(x + 3.5, y + 2.2); g.lineTo(x + 2.4, y + 2.5); g.fill();                    // nose
    g.strokeStyle = brow; g.lineWidth = o.browW || 0.7; g.beginPath(); g.moveTo(x - 1.6, y - 2.0 + (o.browTilt || 0)); g.lineTo(x + 1.6, y - 2.2 - (o.browTilt || 0)); g.stroke();
    if (blink > 0.5) { g.strokeStyle = shade(skin, 0.55); g.lineWidth = 0.55; g.beginPath(); g.moveTo(x - 1.2, y); g.lineTo(x + 1.4, y); g.stroke(); }
    else {
      g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(x, y - 0.1, 1.5, 1.1, 0, 0, 6.3); g.fill();
      g.fillStyle = eye; g.beginPath(); g.arc(x + 0.45 + (o.look || 0), y - 0.1, 0.95, 0, 6.3); g.fill();
      g.fillStyle = '#12101e'; g.beginPath(); g.arc(x + 0.6 + (o.look || 0), y - 0.1, 0.45, 0, 6.3); g.fill();
      g.fillStyle = '#ffffff'; g.fillRect(x + 0.7 + (o.look || 0), y - 0.7, 0.45, 0.45);
      if (lash) { g.strokeStyle = lash; g.lineWidth = 0.5; g.beginPath(); g.moveTo(x - 1.6, y - 0.6); g.quadraticCurveTo(x, y - 1.6, x + 1.7, y - 0.7); g.stroke(); }
    }
    if (mouth > 0.3) { g.fillStyle = '#3a1418'; g.fillRect(x + 0.4, y + 3.4, 1.9, 0.6 + mouth * 0.9); }
    else { g.fillStyle = o.lips || shade(skin, 0.62); g.fillRect(x + 0.4, y + 3.5, 1.9, 0.5); }
  }
  A.h = { seg, limb, legIK, face, shade, beat, ease, P, mixPose };

  // ---------------------------------------------------------------- drawing one actor
  function render(g, D, S, t, n, yaw) {
    if (D.fig) {   // a figure with depth (body3.js): the clip's planted feet become leg angles, and the rest is the same pose
      const F = D.fig, K3 = F.K, hy = -(K3.thigh + K3.shin) + (K3.sink || 0) + S.hipY, fs = F.footScale || 1;   // in depth, a wide stance is in the hips, not a stride
      const P3 = { ox: S.hipX, crouch: S.hipY, lean: S.lean, head: S.head, armF: S.armF, armB: S.armB,
        legF: K3.robe ? [0, 0] : legIK(S.hipX, hy, S.footF[0] * fs, S.footF[1], K3.thigh, K3.shin), legB: K3.robe ? [0, 0] : legIK(S.hipX, hy, S.footB[0] * fs, S.footB[1], K3.thigh, K3.shin), breath: S.breath };
      SH.body3.draw(g, F, P3, { yaw, twist: S.twist || 0, headYaw: (F.headYaw || 0) + (S.hyaw || 0), t, blink: S.blink, mouth: S.mouth, look: F.look || 0, itemF: F.itemF, itemN: F.itemN });
      return;
    }
    const K = D.skel, pal = D.pal;
    const hx = S.hipX, hy = -(K.thigh + K.shin) + K.sink + S.hipY;      // the hips
    const J = { hx, hy, lean: S.lean, t, n, S,
      sh: [hx + Math.sin(-S.lean) * 0 + K.torso * Math.sin(S.lean), hy - K.torso * Math.cos(S.lean)] };     // base of the neck
    const lF = legIK(hx + K.hipF, hy, S.footF[0], S.footF[1], K.thigh, K.shin), lB = legIK(hx + K.hipB, hy, S.footB[0], S.footB[1], K.thigh, K.shin);
    const torsoSpace = fn => { g.save(); g.translate(hx, hy); g.rotate(S.lean); fn(); g.restore(); };
    if (D.back) torsoSpace(() => D.back(g, J, S));
    torsoSpace(() => limb(g, K.armB, -K.torso + 1.5, S.armB[0], S.armB[1], K.upper, K.fore, K.armW, pal.armD || shade(pal.top, 0.72), pal.foreD || shade(pal.fore || pal.top, 0.72), gg => D.hand && D.hand(gg, true, J), null));
    if (!K.robe) {
      limb(g, hx + K.hipB, hy, lB[0], lB[1], K.thigh, K.shin, K.legW, shade(pal.legs, 0.72), shade(pal.legs, 0.72), gg => D.foot(gg, true));
      limb(g, hx + K.hipF, hy, lF[0], lF[1], K.thigh, K.shin, K.legW, pal.legs, pal.legs, gg => D.foot(gg, false), D.knee);
    }
    torsoSpace(() => { D.torso(g, J, S); g.save(); g.translate(K.headX || 0, -K.torso - K.neck); g.rotate(S.head); D.head(g, J, S); g.restore(); });
    torsoSpace(() => limb(g, K.armF, -K.torso + 1.5, S.armF[0], S.armF[1], K.upper, K.fore, K.armW, pal.arm || pal.top, pal.fore || pal.top, gg => D.hand && D.hand(gg, false, J), null));
    if (D.front) torsoSpace(() => D.front(g, J, S));
  }

  A.has = id => !!A.defs[id];
  // Draw actor `n.id` with feet at (x, y). o.talking: they are the one speaking.
  A.draw = function (ctx, n, t, o) {
    const sc = n.scale || 1; ensure(Math.abs(ctx.getTransform().a) * sc);
    const D = A.defs[n.id], f = n.facing || 1;
    // Each person keeps their own finished drawing. In play it is redrawn 30 times a second, not 60: their idle
    // movement is slow, and a phone cannot afford every body drawn in full every frame. Turning redraws at once.
    const C = n._cache || (n._cache = {}), live = !n.still && SH.game && SH.game.state === 'play';
    if (live && C.ss === SS && C.f === f && C.c && t - C.t < 2 && t >= C.t && !(n._af != null && n._af !== f)) { stamp(ctx, n, o, C.c, C.turn, sc); return; }
    // which clip: startled (an emote), talking, or idle; eased between so nobody snaps
    let S = D.clips.idle(t, n);
    n._talk = (n._talk || 0) + ((o.talking ? 1 : 0) - (n._talk || 0)) * 0.14;
    if (n._talk > 0.02) S = mixPose(S, D.clips.talk(t, n), ease(n._talk));
    if (n.emote && n.emote.e !== '...' && n.emote.t < 46) S = mixPose(S, D.clips.react(n.emote.t / 46, t, n), ease(Math.min(1, n.emote.t / 6)) * ease(Math.min(1, (46 - n.emote.t) / 10)));
    if (o.talking) S.mouth = Math.floor(t / 7) % 2 ? 1 : 0;
    const seed = (n.id.charCodeAt(0) * 37 + n.id.length * 91) % 300;
    S.blink = (t + seed) % (D.blinkEvery || 230) < 6 ? 1 : 0;
    // turning: the figure narrows to an edge and opens out facing the other way
    n._af = n._af == null ? f : n._af + (f - n._af) * 0.22; if (Math.abs(f - n._af) < 0.03) n._af = f;
    const base = D.fig ? (D.fig.yaw || 0.6) : 0, yaw = base + (Math.PI / 2 - base) * (1 - Math.abs(n._af));   // they come round through the front
    const turn = D.fig ? (n._af >= 0 ? 1 : -1) : (Math.abs(n._af) < 0.12 ? 0.12 * (n._af < 0 ? -1 : 1) : n._af);

    const g = cv.getContext('2d');
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height);
    g.setTransform(SS, 0, 0, SS, OX * SS, OY * SS);
    render(g, D, S, t, n, yaw);
    // form light, flat: a lit upper edge and a cool shadow toward the feet (no gradient across materials)
    if (!D.fig) { g.setTransform(SS, 0, 0, SS, 0, 0); g.globalCompositeOperation = 'source-atop';
      g.fillStyle = 'rgba(24,16,70,0.20)'; g.fillRect(0, OY - 12, CW, 14);
      g.fillStyle = 'rgba(255,240,205,0.10)'; g.fillRect(0, 0, CW, OY - D.skel.thigh - D.skel.shin - D.skel.torso + 4);
      g.globalCompositeOperation = 'source-over'; }

    const m = mask.getContext('2d');
    m.globalCompositeOperation = 'source-over'; m.clearRect(0, 0, mask.width, mask.height); m.drawImage(cv, 0, 0);
    m.globalCompositeOperation = 'source-in'; m.fillStyle = '#0a0818'; m.fillRect(0, 0, mask.width, mask.height);
    let out = outc;
    if (live) { if (!C.c || C.c.width !== outc.width) { C.c = document.createElement('canvas'); C.c.width = outc.width; C.c.height = outc.height; } out = C.c; }
    const og = out.getContext('2d'), d = Math.max(1, Math.round(0.7 * SS)); og.clearRect(0, 0, out.width, out.height);
    for (const [dx, dy] of [[d, 0], [-d, 0], [0, d], [0, -d]]) og.drawImage(mask, dx, dy);   // four passes make the outline; the figures carry their own ink line inside it
    og.drawImage(cv, 0, 0);
    if (live) { C.ss = SS; C.f = f; C.t = t; C.turn = turn; }
    stamp(ctx, n, o, out, turn, sc);
  };
  function stamp(ctx, n, o, img, turn, sc) {
    ctx.save(); ctx.translate(o.x, o.y); ctx.scale(turn * sc, sc);
    const sm = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = true;
    ctx.drawImage(img, -OX, -OY, CW, CH);
    ctx.imageSmoothingEnabled = sm; ctx.restore();
  }

  // ================================================================ CAELUM, Lord of the Dusk House
  // The tallest. Narrow, long-legged, a high collar, a mantle of night hung from ONE shoulder, and one hand always
  // behind his back. Fifty years of playing the villain: control is the performance. He does not fidget and he does
  // not jump; when something surprises him he gets taller.
  {
    const pal = { top: '#201c44', legs: '#14122a', skin: '#ecd5c8', hair: '#1a1530', silver: '#cfd6ff', mantle: '#0e0b22', eye: '#a58bff' };
    const idle = (t) => {
      const br = Math.sin(t * 0.028), look = beat(t, 460, 110, 60);
      return P({ hipX: -1.2, hipY: br * 0.25, lean: -0.035 - look * 0.03, head: 0.13 - look * 0.36, breath: br,
        footF: [5, 0], footB: [-3.5, 0], armF: [0.06 + br * 0.01, -0.14], armB: [0.32, -1.3] });   // the far hand rests at the small of his back, out of sight
    };
    A.defs.caelum = {
      blinkEvery: 310, pal,
      skel: { thigh: 12.5, shin: 12, torso: 17, neck: 2.2, upper: 8.2, fore: 8, sink: 0.4, hipF: 1.2, hipB: -1.4, armF: 1.6, armB: -2.4, legW: 4.2, armW: 3.3 },
      clips: {
        idle,
        // the free hand turns over, lazily, palm up; the head tilts; nothing else moves
        talk: (t) => { const s = Math.sin(t * 0.085), b = idle(t); return Object.assign(b, { head: 0.06 + s * 0.035, armF: [-0.62 - s * 0.06, -1.05 + Math.sin(t * 0.05) * 0.12] }); },
        // he does not jump: he straightens, and lifts his chin
        react: (k, t) => Object.assign(idle(t), { hipX: -0.2, hipY: -0.9, lean: 0.0, head: -0.16, armF: [0.02, -0.05] }),
      },
      foot: (g, back) => { g.fillStyle = back ? '#08071a' : '#0c0a1c'; g.fillRect(-2.2, -9, 4.4, 9); g.beginPath(); g.moveTo(-2.2, -3); g.lineTo(2.2, -3); g.quadraticCurveTo(6.2, -2.4, 6.4, 0); g.lineTo(-2.2, 0); g.fill();
        if (!back) { g.fillStyle = '#2a2650'; g.fillRect(1.4, -9, 0.8, 6); g.fillStyle = pal.silver; g.fillRect(-2.2, -9.2, 4.4, 0.6); } },
      hand: (g, back) => { g.fillStyle = pal.silver; g.fillRect(-1.9, -2.6, 3.8, 0.7); g.fillStyle = back ? shade(pal.skin, 0.8) : pal.skin; g.beginPath(); g.ellipse(0, 0.6, 1.5, 2.1, 0, 0, 6.3); g.fill(); },
      // behind him: the mantle, a piece of the night sky, hung from his back shoulder to the calf; it is the only
      // part of him that moves freely
      back: (g, J) => {
        const t = J.t, sw = Math.sin(t * 0.035) * 1.6, sw2 = Math.sin(t * 0.05 + 1) * 1.2, top = -17;
        g.fillStyle = pal.mantle; g.beginPath(); g.moveTo(-1, top - 1); g.lineTo(-6, top + 1); g.quadraticCurveTo(-11 + sw * 0.4, top + 16, -12.5 + sw, top + 33); g.lineTo(-8 + sw2, top + 36.5); g.lineTo(-3.5 + sw * 0.5, top + 34); g.quadraticCurveTo(-2, top + 16, 1, top + 4); g.fill();
        g.strokeStyle = '#3a2a6a'; g.lineWidth = 0.6; g.beginPath(); g.moveTo(-5.4, top + 2); g.quadraticCurveTo(-9.6 + sw * 0.4, top + 16, -11 + sw, top + 32); g.moveTo(-3, top + 6); g.quadraticCurveTo(-5 + sw * 0.3, top + 20, -5.6 + sw * 0.6, top + 34); g.stroke();
        g.strokeStyle = pal.silver; g.lineWidth = 0.5; g.beginPath(); g.moveTo(-12.5 + sw, top + 33); g.lineTo(-8 + sw2, top + 36.5); g.lineTo(-3.5 + sw * 0.5, top + 34); g.stroke();
        for (let i = 0; i < 11; i++) { const u = (i + 1) / 12, a = 0.35 + 0.65 * Math.abs(Math.sin(t * 0.04 + i * 2.3)), sx = -3 - 6.5 * u + ((i * 5) % 4) - 1.5 + sw * u, sy = top + 4 + 29 * u; g.globalAlpha = a; g.fillStyle = i % 3 ? '#c8b8ff' : '#fff6d8'; g.fillRect(sx, sy, 0.7, 0.7); if (i % 4 === 0) { g.fillRect(sx - 0.7, sy + 0.2, 2.1, 0.3); g.fillRect(sx + 0.2, sy - 0.7, 0.3, 2.1); } }
        g.globalAlpha = 1;
      },
      // a long coat, closed to the throat, cut close: one clean line from collar to calf
      torso: (g, J, S) => {
        const c = pal.top, cD = shade(c, 0.68), cL = shade(c, 1.4);
        g.fillStyle = c; g.beginPath(); g.moveTo(-3.6, -17); g.lineTo(3.8, -17); g.lineTo(3.4, -9); g.lineTo(3.0, -1); g.lineTo(4.6, 12); g.lineTo(-4.4, 12.5); g.lineTo(-3.2, -1); g.lineTo(-3.4, -9); g.fill();
        g.fillStyle = cD; g.beginPath(); g.moveTo(-3.6, -17); g.lineTo(-1.6, -17); g.lineTo(-1.4, -1); g.lineTo(-2.2, 12.3); g.lineTo(-4.4, 12.5); g.lineTo(-3.2, -1); g.lineTo(-3.4, -9); g.fill();
        g.fillStyle = cL; g.beginPath(); g.moveTo(2.6, -16.6); g.lineTo(3.8, -17); g.lineTo(3.4, -9); g.lineTo(3.0, -2); g.lineTo(2.4, -2); g.fill();
        g.strokeStyle = pal.silver; g.lineWidth = 0.55; g.beginPath(); g.moveTo(1.0, -16.4); g.lineTo(1.0, -1); g.lineTo(2.0, 12); g.stroke();                  // the silver edge of the closing
        g.fillStyle = pal.silver; for (let i = 0; i < 5; i++) g.fillRect(0.5, -14.6 + i * 3, 1.0, 0.7);                                                      // clasps
        g.fillStyle = cD; g.fillRect(-3.2, -1.6, 6.3, 1.4); g.fillStyle = pal.silver; g.fillRect(0.4, -1.5, 1.3, 1.2);                                        // a narrow belt
        g.strokeStyle = cD; g.lineWidth = 0.5; g.beginPath(); g.moveTo(-0.4, 1); g.lineTo(-1.2, 12); g.moveTo(3.0, 1); g.lineTo(3.8, 11.8); g.stroke();        // folds in the skirt of the coat
        // the high collar, standing to the jaw
        g.fillStyle = cD; g.beginPath(); g.moveTo(-3.2, -17); g.lineTo(-3.4, -20.6); g.lineTo(-0.6, -19.2); g.lineTo(0, -17); g.fill();
        g.fillStyle = c; g.beginPath(); g.moveTo(0, -17); g.lineTo(-0.2, -20.2); g.lineTo(3.2, -19.4); g.lineTo(3.6, -17); g.fill(); g.fillStyle = pal.silver; g.fillRect(-0.3, -20.3, 3.5, 0.5);
        // the clasp that holds the mantle: an evening star
        g.fillStyle = pal.silver; g.beginPath(); g.arc(-2.2, -16.2, 1.5, 0, 6.3); g.fill(); g.fillStyle = '#ffffff'; g.fillRect(-2.5, -16.5, 0.7, 0.7);
      },
      head: (g, J, S) => {
        const sk = pal.skin, skD = shade(sk, 0.82), hair = pal.hair;
        g.fillStyle = skD; g.fillRect(-1.2, -1.4, 3, 3.4);                                                                                                    // neck
        g.fillStyle = sk; g.beginPath(); g.moveTo(-3.4, -9.6); g.quadraticCurveTo(1, -10.8, 4.4, -9); g.lineTo(4.8, -5); g.quadraticCurveTo(4.6, -1.6, 3.0, -0.2); g.quadraticCurveTo(0.8, 0.5, -1.2, -0.6); g.lineTo(-3.6, -3); g.fill();   // a long face, a narrow jaw
        g.fillStyle = skD; g.beginPath(); g.moveTo(-3.6, -3.2); g.lineTo(-1.2, -0.6); g.quadraticCurveTo(0.8, 0.5, 3.0, -0.2); g.lineTo(3.4, -1.2); g.quadraticCurveTo(1, -0.6, -1.8, -3); g.fill();
        g.fillStyle = shade(sk, 0.92); g.beginPath(); g.ellipse(-2.4, -5, 1.0, 1.6, 0, 0, 6.3); g.fill();                                                    // ear
        face(g, { x: 2.5, y: -5.6, skin: sk, eye: pal.eye, brow: hair, browW: 0.8, browTilt: 0.25, blink: S.blink, mouth: S.mouth, lash: '#1a1530', lips: '#b98478' });
        // hair: swept back off the brow, one lock fallen forward; a circlet with the evening star set in it
        g.fillStyle = hair; g.beginPath(); g.moveTo(-4.6, -3.4); g.quadraticCurveTo(-6.2, -10, -2.6, -12.4); g.quadraticCurveTo(2, -13.6, 5.2, -10.6); g.lineTo(4.6, -8.8); g.lineTo(2.2, -9.6); g.lineTo(-0.8, -8.6); g.lineTo(-2.4, -6.4); g.lineTo(-2.8, -2.6); g.fill();
        g.fillStyle = shade(hair, 0.6); g.beginPath(); g.moveTo(-4.6, -3.4); g.quadraticCurveTo(-5.6, -8, -3.8, -10.6); g.lineTo(-3, -3); g.fill();
        g.strokeStyle = '#4a4480'; g.lineWidth = 0.5; g.beginPath(); g.moveTo(-3.2, -11); g.quadraticCurveTo(0.6, -12.6, 4.2, -10.4); g.moveTo(-3.8, -8.8); g.quadraticCurveTo(-1, -11, 2.4, -11); g.stroke();
        g.strokeStyle = hair; g.lineWidth = 0.9; g.beginPath(); g.moveTo(4.2, -9.6); g.quadraticCurveTo(5.8, -7.6, 5.0, -5.4); g.stroke();                       // the lock that will not stay back
        g.fillStyle = pal.silver; g.beginPath(); g.moveTo(-3.6, -9.0); g.lineTo(4.6, -9.4); g.lineTo(4.6, -8.7); g.lineTo(-3.6, -8.2); g.fill();
        g.fillStyle = '#ffffff'; g.fillRect(2.6, -10.3, 1.0, 1.0); g.globalAlpha = 0.5 + 0.3 * Math.sin(J.t * 0.06); g.fillRect(2.0, -9.95, 2.2, 0.3); g.fillRect(2.95, -10.9, 0.3, 2.2); g.globalAlpha = 1;
      },
    };
  }

  // ================================================================ GARRICK, general of the Dusk House
  // The widest. Barrel chest, short legs, thick neck, plate on both shoulders, a shield slung on his back.
  // Feet planted wide, arms crossed, big slow breaths; he takes up room on purpose. When something lands, he
  // laughs with his whole chest.
  {
    const pal = { top: '#3a3666', legs: '#24223e', skin: '#d9a77f', hair: '#3a2a20', beard: '#8a4426', steel: '#8f96c0', steelL: '#dfe4f8', steelD: '#555a86', gold: '#ffd27a', leather: '#4a3424', arm: '#3a3666', fore: '#555a86' };
    const idle = (t) => {
      const br = Math.sin(t * 0.034), roll = beat(t, 540, 80, 200), crack = beat(t, 540, 50, 470);
      return P({ hipY: 0.6 - br * 0.3, lean: 0.03 - roll * 0.05, head: 0.02 + crack * 0.26 * Math.sin(t * 0.25), breath: br,
        footF: [7, 0], footB: [-6.5, 0], armF: mixA([-0.1, -1.5], [0.18, -0.3], roll), armB: [-0.2, -1.66] });   // arms crossed: both forearms lie across the chest
    };
    A.defs.bram = {
      blinkEvery: 260, pal,
      skel: { thigh: 9.2, shin: 9, torso: 17.5, neck: 0.8, upper: 7.6, fore: 7.2, sink: 0.6, hipF: 2.4, hipB: -2.6, armF: 3.6, armB: -3.4, legW: 6.2, armW: 5.6, headX: 0.6 },
      clips: {
        idle,
        // a fist thumps his chest on the beat of what he is saying; every few beats a finger jabs
        talk: (t) => { const b = idle(t), ph = (t % 120) / 120, jab = ph > 0.7 ? ease((ph - 0.7) / 0.1) * ease((1 - ph) / 0.15) : 0, th = Math.max(0, Math.sin(t * 0.21));
          return Object.assign(b, { lean: 0.05 + jab * 0.06, head: -0.03 - th * 0.03, armF: mixA([-0.72 + th * 0.1, -1.95 + th * 0.25], [-1.25, -0.25], jab), armB: [0.25, -0.55] }); },
        // he throws his head back and laughs; the chest shakes
        react: (k, t) => Object.assign(idle(t), { hipY: 0.6 + Math.abs(Math.sin(t * 0.6)) * 0.9, lean: -0.1, head: -0.42 + Math.sin(t * 0.9) * 0.05, armF: [0.3, -0.5], armB: [0.5, -0.4], mouth: 1 }),
      },
      foot: (g, back) => { g.fillStyle = back ? '#100c18' : '#1c1626'; g.fillRect(-3.2, -8, 6.4, 8); g.beginPath(); g.moveTo(-3.2, -3.4); g.lineTo(3.2, -3.4); g.quadraticCurveTo(7.6, -2.8, 7.6, 0); g.lineTo(-3.2, 0); g.fill();
        if (!back) { g.fillStyle = pal.steelD; g.fillRect(-3.4, -8.4, 6.8, 3.2); g.fillStyle = pal.steel; g.fillRect(-2.6, -8.4, 6, 2.6); g.fillStyle = pal.steelL; g.fillRect(2.2, -8.4, 1.2, 2.6); } },
      knee: (g) => { g.fillStyle = pal.steelD; g.beginPath(); g.ellipse(0.8, 0, 3.2, 3.4, 0, 0, 6.3); g.fill(); g.fillStyle = pal.steel; g.beginPath(); g.ellipse(1.2, -0.3, 2.4, 2.6, 0, 0, 6.3); g.fill(); g.fillStyle = pal.steelL; g.fillRect(1.8, -2, 1, 2); },
      hand: (g, back) => { g.fillStyle = pal.steelD; g.fillRect(-2.8, -4.4, 5.6, 3.4); g.fillStyle = pal.steel; g.fillRect(-2.0, -4.4, 4.8, 3.0); g.fillStyle = pal.steelL; g.fillRect(1.8, -4.4, 1.0, 3.0);
        g.fillStyle = back ? shade(pal.skin, 0.8) : pal.skin; g.beginPath(); g.arc(0, 0.6, 2.5, 0, 6.3); g.fill(); g.fillStyle = 'rgba(0,0,0,0.2)'; g.fillRect(-2.4, 1.2, 4.8, 0.6); },
      // on his back: a round shield of star-steel, dented, with the Dusk star on its boss
      back: (g, J) => {
        g.fillStyle = pal.steelD; g.beginPath(); g.ellipse(-9.6, -9.5, 4.6, 10, 0.1, 0, 6.3); g.fill();
        g.fillStyle = pal.steel; g.beginPath(); g.ellipse(-10.4, -9.5, 3.6, 9, 0.1, 0, 6.3); g.fill();
        g.fillStyle = pal.steelL; g.fillRect(-13.4, -14, 0.9, 8); g.fillStyle = pal.steelD; g.fillRect(-12, -5, 1.8, 0.7); g.fillRect(-11.4, -13, 0.7, 2); g.fillStyle = pal.gold; g.fillRect(-12.6, -10.2, 1.6, 1.6);   // dents
        g.strokeStyle = pal.leather; g.lineWidth = 1.4; g.beginPath(); g.moveTo(-6.4, -16.5); g.lineTo(5, -4); g.stroke();
      },
      // a cuirass over a barrel of a chest; the plates overlap downward; a fur collar; the House's star
      torso: (g, J, S) => {
        const b = S.breath * 0.5, c = pal.top;
        g.fillStyle = pal.steelD; g.beginPath(); g.moveTo(-8.2, -17); g.lineTo(8.6 + b, -17); g.lineTo(9.6 + b, -9); g.lineTo(7.4, -1); g.lineTo(7.2, 2.5); g.lineTo(-7.4, 2.5); g.lineTo(-7.0, -1); g.lineTo(-8.8, -9); g.fill();
        g.fillStyle = pal.steel; g.beginPath(); g.moveTo(-5.2, -17); g.lineTo(8.6 + b, -17); g.lineTo(9.6 + b, -9); g.lineTo(7.4, -1); g.lineTo(-4.4, -1); g.lineTo(-5.6, -9); g.fill();
        g.fillStyle = pal.steelL; g.beginPath(); g.moveTo(6.6 + b, -16.4); g.lineTo(8.6 + b, -17); g.lineTo(9.6 + b, -9); g.lineTo(8.2, -3); g.lineTo(7.0, -3); g.lineTo(8.0, -9); g.fill();
        g.strokeStyle = pal.steelD; g.lineWidth = 0.6; g.beginPath(); g.moveTo(-5, -11.6); g.quadraticCurveTo(2, -9.6, 9.2 + b, -11.4); g.moveTo(-4.6, -6.4); g.quadraticCurveTo(2, -4.6, 8.4, -6.2); g.stroke();     // where the plates overlap
        g.fillStyle = pal.gold; g.fillRect(2.4, -14.6, 0.9, 2.9); g.fillRect(1.4, -13.6, 2.9, 0.9);                                                               // the Dusk House's star
        g.fillStyle = pal.leather; g.fillRect(-7.2, -1.2, 14.6, 2.6); g.fillStyle = shade(pal.leather, 1.5); g.fillRect(-7.2, -1.2, 14.6, 0.5); g.fillStyle = pal.gold; g.fillRect(2.2, -1.4, 3, 3);                // belt
        g.fillStyle = c; g.beginPath(); g.moveTo(-7.4, 1.4); g.lineTo(7.2, 1.4); g.lineTo(8.2, 7.6); g.lineTo(-8.2, 7.6); g.fill(); g.fillStyle = shade(c, 0.7); g.fillRect(-8.2, 1.4, 4, 6.2);                   // the skirt of his gambeson
        g.strokeStyle = shade(c, 0.6); g.lineWidth = 0.5; for (let i = -1; i < 3; i++) { g.beginPath(); g.moveTo(i * 3.4, 1.6); g.lineTo(i * 3.8, 7.4); g.stroke(); }
        // pauldrons on both shoulders: the far one first
        g.fillStyle = pal.steelD; g.beginPath(); g.ellipse(-4.6, -16.6, 4.4, 3.2, -0.15, 0, 6.3); g.fill();
        g.fillStyle = pal.steelD; g.beginPath(); g.ellipse(4.4, -16.8, 5.6, 4.0, 0.12, 0, 6.3); g.fill(); g.fillStyle = pal.steel; g.beginPath(); g.ellipse(4.8, -17.3, 4.8, 3.2, 0.12, 0, 6.3); g.fill();
        g.fillStyle = pal.steelL; g.beginPath(); g.ellipse(6.0, -18.6, 2.2, 0.8, 0.12, 0, 6.3); g.fill(); g.fillStyle = pal.gold; g.fillRect(3, -14.6, 3.6, 0.6);
        // a fur collar, in tufts
        for (let i = 0; i < 6; i++) { g.fillStyle = i % 2 ? '#5a4634' : '#6e5842'; g.beginPath(); g.ellipse(-4.4 + i * 1.9, -17.6 - (i % 2) * 0.5, 1.7, 1.5, 0, 0, 6.3); g.fill(); }
      },
      head: (g, J, S) => {
        const sk = pal.skin, skD = shade(sk, 0.8);
        g.fillStyle = skD; g.fillRect(-2.6, -1.2, 5.6, 2.8);                                                                                                  // a neck like a post
        g.fillStyle = sk; g.beginPath(); g.moveTo(-4.4, -9); g.quadraticCurveTo(0.6, -10.4, 4.8, -8.6); g.lineTo(5.2, -4.4); g.lineTo(4.6, -0.4); g.lineTo(-2.2, -0.2); g.lineTo(-4.6, -3); g.fill();   // a square head
        g.fillStyle = skD; g.fillRect(-4.6, -5, 1.6, 3);
        g.fillStyle = shade(sk, 0.9); g.beginPath(); g.ellipse(-3.0, -4.8, 1.2, 1.7, 0, 0, 6.3); g.fill();
        face(g, { x: 2.6, y: -5.6, skin: sk, eye: '#5a3a22', brow: pal.hair, browW: 1.1, browTilt: -0.15, blink: S.blink, mouth: 0 });
        g.fillStyle = '#a85a4a'; g.fillRect(3.6, -8.4, 0.6, 5.2);                                                                                           // the scar through his brow
        // the beard: full, rust-red, squared off; it opens when he laughs
        g.fillStyle = pal.beard; g.beginPath(); g.moveTo(-3.6, -3.6); g.lineTo(5.2, -3.4); g.lineTo(5.4, -0.6); g.lineTo(4.2, 2.6 + S.mouth * 0.8); g.lineTo(-1.6, 2.2 + S.mouth * 0.8); g.lineTo(-3.8, -0.4); g.fill();
        g.fillStyle = shade(pal.beard, 0.7); g.beginPath(); g.moveTo(-3.8, -0.4); g.lineTo(-1.6, 2.2 + S.mouth * 0.8); g.lineTo(1, 2.4 + S.mouth * 0.8); g.lineTo(-1.4, -0.6); g.fill();
        g.strokeStyle = shade(pal.beard, 1.35); g.lineWidth = 0.45; g.beginPath(); g.moveTo(1.2, -2.6); g.lineTo(1.6, 1.6); g.moveTo(3.2, -2.6); g.lineTo(3.4, 1.4); g.stroke();
        if (S.mouth > 0.3) { g.fillStyle = '#3a1418'; g.fillRect(1.6, -2.0, 2.8, 1.4); g.fillStyle = '#f4f0e0'; g.fillRect(1.8, -2.0, 2.4, 0.5); } else { g.fillStyle = '#4a1a10'; g.fillRect(1.8, -1.8, 2.4, 0.5); }
        g.fillStyle = pal.hair; g.beginPath(); g.moveTo(-4.6, -6); g.quadraticCurveTo(-5, -10, 0, -10.8); g.quadraticCurveTo(3.6, -10.8, 5.0, -8.8); g.lineTo(4.2, -8.4); g.quadraticCurveTo(0, -9.6, -3.4, -8); g.lineTo(-3.6, -5.4); g.fill();   // cropped close
      },
    };
  }

  // ================================================================ IRIS, seer of the Dusk House
  // The smallest. A bell of robe to the ground, sleeves too long for her arms, a great knot of white hair with
  // star-pins in it, a brass ring held up to read the sky through. She is never looking at the ground and she is
  // never still: on her toes, rocking, one finger tracing lines only she can see.
  {
    const pal = { top: '#3a4a9a', legs: '#24306a', robe: '#24306a', skin: '#f2d9c8', hair: '#f4f0ff', silver: '#dfe6ff', brass: '#c8a050', eye: '#8fd8ff', arm: '#3a4a9a', fore: '#3a4a9a' };
    const idle = (t) => {
      const rock = Math.sin(t * 0.052), tr = t * 0.06, ring = beat(t, 400, 100, 130);
      return P({ hipX: rock * 1.3, hipY: -0.8 - Math.abs(rock) * 0.7, lean: rock * 0.03 - 0.03, head: -0.34 + ring * 0.2 + Math.sin(t * 0.03) * 0.04, breath: Math.sin(t * 0.05),
        footF: [2, 0], footB: [-2, 0], armF: mixA([-2.25 + Math.sin(tr) * 0.32, -0.3 + Math.cos(tr * 1.3) * 0.35], [-1.0, -0.8], ring), armB: mixA([-0.55, -1.65], [-2.05, -1.15], ring) });
    };
    A.defs.iris = {
      blinkEvery: 170, pal,
      skel: { thigh: 7, shin: 7, torso: 11, neck: 1.2, upper: 5.6, fore: 5.6, sink: 0, hipF: 1, hipB: -1, armF: 1.6, armB: -1.6, legW: 3, armW: 3.4, robe: true },
      clips: {
        idle,
        // both hands flutter and she bounces: she talks with all of her
        talk: (t) => Object.assign(idle(t), { hipY: -0.8 - Math.abs(Math.sin(t * 0.16)) * 1.6, head: -0.12 + Math.sin(t * 0.13) * 0.08, armF: [-1.25 + Math.sin(t * 0.34) * 0.3, -0.95 + Math.cos(t * 0.27) * 0.35], armB: [-1.05 + Math.cos(t * 0.31) * 0.3, -1.15 + Math.sin(t * 0.25) * 0.3] }),
        // she pops up on her toes, sleeves flying
        react: (k, t) => Object.assign(idle(t), { hipY: -1 - Math.sin(k * Math.PI) * 4, head: -0.2, armF: [-2.5, -0.3], armB: [-2.7, 0.2] }),
      },
      foot: () => { },
      // the sleeve hangs past her hand: you see a bell of cloth and the tips of her fingers
      hand: (g, back, J) => { const c = back ? shade(pal.top, 0.72) : pal.top; g.fillStyle = c; g.beginPath(); g.moveTo(-1.6, -4.5); g.lineTo(1.6, -4.5); g.lineTo(3.4, 1.6); g.lineTo(-3.4, 1.6); g.fill(); g.fillStyle = pal.silver; g.fillRect(-3.4, 1.0, 6.8, 0.7);
        g.fillStyle = pal.skin; g.fillRect(-0.9, 1.6, 1.8, 1.7);
        if (back) { g.strokeStyle = pal.brass; g.lineWidth = 0.9; g.beginPath(); g.arc(0, 6.4, 3.4, 0, 6.3); g.stroke(); g.lineWidth = 0.4; g.beginPath(); g.moveTo(-3.4, 6.4); g.lineTo(3.4, 6.4); g.moveTo(0, 3); g.lineTo(0, 9.8); g.stroke(); g.fillStyle = '#fff6d8'; g.fillRect(-0.4, 6, 0.8, 0.8); } },   // the brass ring she reads the sky through
      back: (g, J) => {   // the robe is one bell from her ribs to the ground; it lags behind her rocking
        const lag = -J.S.hipX * 0.5, top = -11;
        g.fillStyle = shade(pal.robe, 0.72); g.beginPath(); g.moveTo(-3.6, top + 4); g.quadraticCurveTo(-7 + lag, top + 14, -8.4 + lag * 1.4 - J.hx, -J.hy); g.lineTo(8.4 + lag * 1.4 - J.hx, -J.hy); g.quadraticCurveTo(7 + lag, top + 14, 3.6, top + 4); g.fill();
      },
      torso: (g, J, S) => {
        const lag = -S.hipX * 0.5, top = -11, gx = -J.hx, gy = -J.hy, c = pal.robe;
        g.fillStyle = c; g.beginPath(); g.moveTo(-3.2, top + 3); g.quadraticCurveTo(-5.6 + lag, top + 14, -7 + lag * 1.4 + gx, gy); g.lineTo(8.4 + lag * 1.4 + gx, gy); g.quadraticCurveTo(7 + lag, top + 14, 3.6, top + 3); g.fill();
        g.fillStyle = shade(c, 1.3); g.beginPath(); g.moveTo(2.8, top + 4); g.quadraticCurveTo(6 + lag, top + 14, 7.2 + lag * 1.4 + gx, gy); g.lineTo(8.4 + lag * 1.4 + gx, gy); g.quadraticCurveTo(7 + lag, top + 14, 3.6, top + 3); g.fill();
        g.strokeStyle = shade(c, 0.66); g.lineWidth = 0.5; for (const fx of [-2, 1, 4]) { g.beginPath(); g.moveTo(fx * 0.5, top + 8); g.quadraticCurveTo(fx + lag, top + 16, fx * 1.5 + lag * 1.4 + gx, gy - 0.6); g.stroke(); }
        g.fillStyle = pal.silver; g.fillRect(-7 + lag * 1.4 + gx, gy - 1.1, 15.4, 0.7);                                                                       // the hem
        for (const [sx, sy, k] of [[-2, 0.3, 0], [3, 0.42, 1], [0.5, 0.62, 2], [4.5, 0.78, 3], [-3, 0.8, 4], [1.5, 0.9, 5]]) { g.globalAlpha = 0.5 + 0.5 * Math.abs(Math.sin(J.t * 0.04 + k * 1.7)); g.fillStyle = '#fff6d8'; g.fillRect(sx + lag * sy + gx * sy, top + 6 + (gy - top - 8) * sy, 0.7, 0.7); }
        g.globalAlpha = 1;
        // the bodice, and a wide soft collar
        g.fillStyle = pal.top; g.beginPath(); g.moveTo(-3.4, top); g.lineTo(3.6, top); g.lineTo(3.8, top + 5); g.lineTo(-3.4, top + 5); g.fill(); g.fillStyle = shade(pal.top, 0.72); g.fillRect(-3.4, top, 1.8, 5);
        g.fillStyle = pal.silver; g.beginPath(); g.moveTo(-3.8, top - 0.4); g.lineTo(4.2, top - 0.4); g.lineTo(2.6, top + 2.2); g.lineTo(0.4, top + 0.8); g.lineTo(-2.6, top + 2.0); g.fill();
        g.fillStyle = pal.brass; g.fillRect(-3.4, top + 4.4, 7.2, 0.9);
      },
      head: (g, J, S) => {
        const sk = pal.skin, skD = shade(sk, 0.84), hair = pal.hair, hairD = '#c8c0e8';
        g.fillStyle = skD; g.fillRect(-0.8, -1.2, 2.4, 2.4);
        // the knot of hair, behind the head: bigger than the head ought to carry, with star-pins through it
        g.fillStyle = hairD; g.beginPath(); g.arc(-4.4, -9.6, 5.0, 0, 6.3); g.fill(); g.fillStyle = hair; g.beginPath(); g.arc(-4.0, -10.0, 4.4, 0, 6.3); g.fill();
        g.strokeStyle = hairD; g.lineWidth = 0.5; g.beginPath(); g.arc(-4.0, -10.0, 2.6, 0.6, 4.2); g.stroke(); g.beginPath(); g.arc(-4.0, -10.0, 3.6, 3.4, 5.6); g.stroke();
        g.strokeStyle = pal.brass; g.lineWidth = 0.6; g.beginPath(); g.moveTo(-8.6, -13.6); g.lineTo(-0.4, -7.6); g.moveTo(-7.8, -6); g.lineTo(-1.2, -12.6); g.stroke(); g.fillStyle = '#fff6d8'; g.fillRect(-9.2, -14.2, 1.2, 1.2); g.fillRect(-8.4, -6.4, 1.2, 1.2);
        g.fillStyle = sk; g.beginPath(); g.moveTo(-3, -8.6); g.quadraticCurveTo(1, -9.8, 4.2, -8.2); g.lineTo(4.6, -4.2); g.quadraticCurveTo(4.2, -1, 2.4, -0.2); g.quadraticCurveTo(0.2, 0.4, -1.4, -0.8); g.lineTo(-3.2, -3); g.fill();   // a round young face
        g.fillStyle = skD; g.beginPath(); g.moveTo(-3.2, -3); g.lineTo(-1.4, -0.8); g.quadraticCurveTo(0.2, 0.4, 2.4, -0.2); g.lineTo(2.8, -1); g.quadraticCurveTo(0.6, -0.6, -1.6, -2.8); g.fill();
        face(g, { x: 2.3, y: -4.9, skin: sk, eye: pal.eye, brow: hairD, browW: 0.6, browTilt: -0.3, blink: S.blink, mouth: S.mouth, lash: '#8a86b0', look: 0.2 });
        g.globalAlpha = 0.3; g.fillStyle = '#ff8a9a'; g.beginPath(); g.ellipse(1.0, -2.8, 1.3, 0.8, 0, 0, 6.3); g.fill(); g.globalAlpha = 1;
        g.fillStyle = hair; g.beginPath(); g.moveTo(-3.6, -3.4); g.quadraticCurveTo(-5, -9, -1.6, -10.6); g.quadraticCurveTo(2.6, -11.6, 4.8, -9); g.lineTo(4.4, -7.4); g.lineTo(2.4, -8.4); g.lineTo(0, -7.2); g.lineTo(-2, -6); g.lineTo(-2.4, -3); g.fill();
        g.fillStyle = pal.silver; g.fillRect(-2.4, -8.6, 6.8, 0.6); g.fillStyle = '#ffffff'; g.fillRect(2.6, -9.3, 0.9, 0.9);                                    // her circlet
        g.strokeStyle = hair; g.lineWidth = 0.7; g.beginPath(); g.moveTo(4.2, -7.6); g.quadraticCurveTo(5.4, -5.6, 4.6, -3.6); g.stroke();                       // a wisp that got away
      },
    };
  }

  // ================================================================ the same three, as figures with depth (body3.js)
  {
    const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
    // a band round the head (a circlet), with a star set in it
    const circlet = (bd, J, col, p) => bd.fn(J.Hc[2] + J.K.headR * 1.4, g => { g.strokeStyle = col; g.lineWidth = 0.7; g.beginPath(); let first = true; for (let al = -1.2; al <= 1.9; al += 0.25) { const q = J.onHead(al, p, 1.02); if (q[2] < -0.1) continue; first ? g.moveTo(q[0], q[1]) : g.lineTo(q[0], q[1]); first = false; } g.stroke(); const q = J.onHead(0.3, p - 0.05, 1.06); if (q[2] > 0) { g.fillStyle = '#ffffff'; g.fillRect(q[0] - 0.6, q[1] - 0.6, 1.2, 1.2); g.globalAlpha = 0.5 + 0.3 * Math.sin(J.t * 0.06); g.fillRect(q[0] - 1.4, q[1] - 0.15, 2.8, 0.3); g.fillRect(q[0] - 0.15, q[1] - 1.4, 0.3, 2.8); g.globalAlpha = 1; } });

    // ---- Caelum: the tallest and the narrowest; a long coat closed to a high collar; the night hung from one shoulder
    { const top = '#211d48', silver = '#cfd6ff';
      A.defs.caelum.fig = {
        yaw: 0.62, headYaw: 0.22, look: 0.2,
        K: { thigh: 12.5, shin: 12, torso: 16.6, neck: 2.6, headR: 5.0, upper: 8.2, fore: 8, hipW: 1.9, shW: 3.7, legR: [2.3, 1.9, 1.4], armR: [1.7, 1.45, 1.15], pelvisR: 3.6, waistR: 2.9, chestR: 3.9, neckR: 1.2, boot: 0.78, foot: 4.4, armOut: 0.1, sink: 0.4 },
        pal: { skin: '#ecd5c8', top, hips: top, legs: '#14122a', boots: '#0c0a1c', hair: '#1a1530', eye: '#a58bff', sleeve: top, brow: '#1a1530', lash: '#1a1530', lips: '#b98478' },
        skirt: { top: 3, len: 14.5, r0: 3.3, r1: 4.9, col: top, hem: silver, bias: -0.2 }, belt: '#0e0c24', wristBand: silver, bootBand: silver, browTilt: 0.25, browW: 0.8,
        hair: [{ al: 2.8, p: -0.9, k: 0.3, r: 1.0 }, { al: 0.9, p: -1.0, k: 0.7, r: 0.5, bias: 3 }, { al: -0.2, p: -1.08, k: 0.7, r: 0.48, bias: 3 }, { al: 1.6, p: -0.45, k: 0.7, r: 0.5, bias: 3 }],
        extra(bd, J) {
          const t = J.t, sw = Math.sin(t * 0.035) * 1.6, sw2 = Math.sin(t * 0.05 + 1) * 1.2;
          // the mantle: a piece of the night sky, from his far shoulder to his calf; the only part of him that moves freely
          const root = add(add(J.chest, mul(J.side, -2.4)), [-1.5, 0, 0]), a1 = bd.P(add(root, [2.5, -0.8, 2.5])), a2 = bd.P(add(root, [-3, 0.6, -1.5]));
          const b1 = bd.P(add(root, [-5 + sw * 0.5, 33, 3.5])), b2 = bd.P(add(root, [-15 + sw, 30, -3])), m = bd.P(add(root, [-11.5 + sw2, 36, 0]));
          bd.fn(Math.min(a1[2], a2[2], b1[2], b2[2]) - 3, g => {
            const gr = g.createLinearGradient(a1[0], a1[1], m[0], m[1]); gr.addColorStop(0, '#2a2460'); gr.addColorStop(0.35, '#120f2c'); gr.addColorStop(1, '#07061a');
            g.fillStyle = gr; g.beginPath(); g.moveTo(a1[0], a1[1]); g.quadraticCurveTo(b1[0] + 2, (a1[1] + b1[1]) / 2, b1[0], b1[1]); g.lineTo(m[0], m[1]); g.lineTo(b2[0], b2[1]); g.quadraticCurveTo(b2[0] + 1, (a2[1] + b2[1]) / 2, a2[0], a2[1]); g.closePath(); g.fill(); g.strokeStyle = 'rgba(10,8,24,0.5)'; g.lineWidth = 0.4; g.stroke();
            g.strokeStyle = silver; g.lineWidth = 0.5; g.beginPath(); g.moveTo(b1[0], b1[1]); g.lineTo(m[0], m[1]); g.lineTo(b2[0], b2[1]); g.stroke();
            for (let i = 0; i < 12; i++) { const u = 0.1 + ((i * 7) % 9) / 10, v = ((i * 5) % 7) / 7, x0 = a1[0] + (a2[0] - a1[0]) * v, y0 = a1[1] + (a2[1] - a1[1]) * v, x1 = b1[0] + (b2[0] - b1[0]) * v, y1 = b1[1] + (b2[1] - b1[1]) * v, sx = x0 + (x1 - x0) * u, sy = y0 + (y1 - y0) * u; g.globalAlpha = 0.35 + 0.65 * Math.abs(Math.sin(t * 0.04 + i * 2.3)); g.fillStyle = i % 3 ? '#c8b8ff' : '#fff6d8'; g.fillRect(sx, sy, 0.7, 0.7); if (i % 4 === 0) { g.fillRect(sx - 0.7, sy + 0.2, 2.1, 0.3); g.fillRect(sx + 0.2, sy - 0.7, 0.3, 2.1); } }
            g.globalAlpha = 1;
          });
          bd.cap(add(J.chest, mul(J.up, -0.6)), add(J.chest, mul(J.up, 1.5)), 2.3, 1.85, top, { bias: 0.4, band: [[0.92, 0.45, silver]] });       // the high collar
          bd.ball(add(add(J.chest, mul(J.side, -2.6)), [1.2, 1.2, 0]), 1.4, silver, { bias: 2 });                                              // the clasp that holds the mantle
          bd.fn(bd.P(J.chest)[2] + 5, g => { const c0 = bd.P(add(J.chest, [3.6, 1, 0.6])), c1 = bd.P(add(J.hip, [3.3, -2, 0.6])), c2 = bd.P(add(J.hip, [4.4, 12, 0.6])); g.strokeStyle = silver; g.lineWidth = 0.5; g.beginPath(); g.moveTo(c0[0], c0[1]); g.lineTo(c1[0], c1[1]); g.lineTo(c2[0], c2[1]); g.stroke(); for (let i = 0; i < 5; i++) { const u = 0.1 + i * 0.2; g.fillStyle = silver; g.fillRect(c0[0] + (c1[0] - c0[0]) * u - 0.6, c0[1] + (c1[1] - c0[1]) * u, 1.2, 0.7); } });   // the silver edge where the coat closes, and its clasps
          circlet(bd, J, silver, -0.62);
        },
      }; }

    // ---- Garrick: the widest; a cuirass over a barrel chest, plate on both shoulders, a fur collar, a shield on his back
    { const steel = '#8f96c0', cloth = '#3a3666', rust = '#8a4426';
      A.defs.bram.fig = {
        yaw: 0.34, headYaw: 0.4, beard: true, footScale: 0.35,
        K: { thigh: 9.2, shin: 9, torso: 17, neck: 0.9, headR: 5.6, upper: 7.6, fore: 7.2, hipW: 4.0, shW: 6.5, legR: [3.3, 2.8, 2.2], armR: [3.1, 2.7, 2.2], pelvisR: 6.2, waistR: 5.9, chestR: 7.5, neckR: 2.5, boot: 0.6, foot: 5, armOut: 0.24, sink: 0.6 },
        pal: { skin: '#d9a77f', top: steel, hips: cloth, legs: '#34325a', boots: '#1c1626', hair: '#3a2a20', eye: '#5a3a22', sleeve: cloth, fore: '#6a7098', brow: '#3a2a20' },
        skirt: { top: 1, len: 3.6, r0: 6.2, r1: 6.9, col: '#4a4680', hem: '#dfe4f8', bias: -0.1 }, belt: '#4a3424', pauldron: 'both', pauldronCol: steel, knee: steel, wristBand: '#dfe4f8', browW: 1.1, browTilt: -0.15,
        hair: [{ al: 2.9, p: -1.05, k: 0.2, r: 1.0 }],
        extra(bd, J) {
          const R = J.K.headR;
          // the beard: full, rust-red; it opens when he laughs
          { const q = J.onHead(0.12, 0.72, 0.62), q2 = J.onHead(0.5, 0.45, 0.7); bd.L.push({ k: 1, c: [q[0], q[1] + (J.S.mouth ? 0.5 : 0), 0], r: R * 0.78, ry: R * 0.72, col: rust, d: J.Hc[2] + R * 1.2 }); bd.L.push({ k: 1, c: [q2[0], q2[1], 0], r: R * 0.5, ry: R * 0.55, col: rust, d: J.Hc[2] + R * 1.15 });
            if (J.S.mouth) bd.fn(J.Hc[2] + R * 1.3, g => { const m = J.onHead(0.12, 0.5, 1.0); g.fillStyle = '#3a1418'; g.beginPath(); g.ellipse(m[0], m[1], 1.5, 1.0, 0, 0, 6.3); g.fill(); g.fillStyle = '#f4f0e0'; g.fillRect(m[0] - 1.1, m[1] - 0.9, 2.2, 0.5); }); }
          bd.fn(J.Hc[2] + R * 1.6, g => { const sc = J.onHead(0.62, -0.3, 1.0); if (sc[2] > 0) { g.fillStyle = '#a85a4a'; g.fillRect(sc[0], sc[1] - 2.2, 0.6, 4.6); } });   // the scar through his brow
          // on his back: a round shield of star-steel, dented, the House's star on its boss
          const sc = add(J.chest, [-8.4, 7.5, 0]), sp = bd.P(sc);
          bd.ball(sc, 8, '#7a80aa', { ry: 9.6, bias: -2 }); bd.fn(sp[2] - 1.9, g => { g.fillStyle = '#ffd27a'; g.fillRect(sp[0] - 0.9, sp[1] - 0.9, 1.8, 1.8); g.fillStyle = '#555a86'; g.fillRect(sp[0] - 3, sp[1] + 3, 2, 0.7); g.fillRect(sp[0] + 1, sp[1] - 5, 0.7, 2.2); });
          for (let i = 0; i < 7; i++) { const a = -1.6 + i * 0.55; bd.ball(add(add(J.chest, mul(J.up, 0.3)), [Math.cos(a) * 3.6, 0, Math.sin(a) * 4.4]), 2.0, i % 2 ? '#5a4634' : '#6e5842', { bias: 0.5 }); }   // a fur collar, in tufts
          bd.fn(bd.P(J.chest)[2] + 9, g => { const e = bd.P(add(J.chest, [7.4, 6, 1.5])); g.fillStyle = '#ffd27a'; g.fillRect(e[0] - 0.5, e[1] - 1.6, 1, 3.2); g.fillRect(e[0] - 1.6, e[1] - 0.5, 3.2, 1); });   // the Dusk House's star on the cuirass
        },
      }; }

    // ---- Iris: the smallest; a bell of robe to the ground, sleeves past her hands, a great knot of white hair
    { const robe = '#24306a', top = '#3a4a9a', silver = '#dfe6ff', brass = '#c8a050';
      A.defs.iris.fig = {
        yaw: 0.55, headYaw: 0.1, look: 0.25,
        K: { robe: true, thigh: 7, shin: 7, torso: 10.6, neck: 1.2, headR: 4.9, upper: 5.4, fore: 5.4, hipW: 1.6, shW: 3.0, legR: [1, 1, 1], armR: [1.6, 1.5, 1.2], cuff: 2.1, pelvisR: 3.3, waistR: 2.8, chestR: 3.4, neckR: 1.1, armOut: 0.18 },
        pal: { skin: '#f2d9c8', top, hips: robe, legs: robe, boots: robe, hair: '#f4f0ff', eye: '#8fd8ff', sleeve: top, brow: '#c8c0e8', lash: '#8a86b0' },
        skirt: { top: 4.5, len: 14.2, r0: 3.0, r1: 6.6, col: robe, hem: silver }, belt: brass, wristBand: silver, browW: 0.6, browTilt: -0.3,
        hair: [{ al: 2.8, p: -0.9, k: 0.3, r: 1.0 }, { al: 3.1, p: -0.75, k: 1.3, r: 1.0, col: '#e4def8' }, { al: 0.8, p: -0.95, k: 0.72, r: 0.5, bias: 3 }, { al: -0.2, p: -1.0, k: 0.7, r: 0.48, bias: 3 }, { al: 1.5, p: -0.45, k: 0.7, r: 0.5, bias: 3 }],
        // the brass ring she reads the sky through, in her far hand
        itemF(g) { g.strokeStyle = brass; g.lineWidth = 0.9; g.beginPath(); g.arc(0, -3.6, 3.4, 0, 6.3); g.stroke(); g.lineWidth = 0.4; g.beginPath(); g.moveTo(-3.4, -3.6); g.lineTo(3.4, -3.6); g.moveTo(0, -7); g.lineTo(0, -0.2); g.stroke(); g.fillStyle = '#fff6d8'; g.fillRect(-0.4, -4, 0.8, 0.8); },
        extra(bd, J) {
          const t = J.t, R = J.K.headR;
          bd.fn(J.Hc[2] - R * 0.6, g => { const b = J.onHead(3.1, -0.75, 1.3); g.strokeStyle = brass; g.lineWidth = 0.6; g.beginPath(); g.moveTo(b[0] - 5, b[1] - 4.4); g.lineTo(b[0] + 4.4, b[1] + 3.6); g.moveTo(b[0] - 4.4, b[1] + 4); g.lineTo(b[0] + 3.6, b[1] - 4.6); g.stroke(); g.fillStyle = '#fff6d8'; g.fillRect(b[0] - 5.8, b[1] - 5.2, 1.3, 1.3); g.fillRect(b[0] - 5, b[1] + 3.6, 1.3, 1.3); });   // star-pins through the knot
          circlet(bd, J, silver, -0.6);
          // the robe hangs in folds
          bd.fn(bd.P(J.hip)[2] + 8.5, g => { g.strokeStyle = 'rgba(10,8,40,0.45)'; g.lineWidth = 0.5; for (const v of [-0.45, 0.05, 0.5]) { const q0 = bd.P(add(J.hip, [0.5, 2, 0])), q1 = bd.P(add(J.hip, [0.5, 13.6, 0])); g.beginPath(); g.moveTo(q0[0] + v * 3, q0[1]); g.quadraticCurveTo(q0[0] + v * 6, (q0[1] + q1[1]) / 2, q1[0] + v * 11 - J.S.hipX, q1[1]); g.stroke(); } });
          // stars stitched down the robe
          bd.fn(bd.P(J.hip)[2] + 9, g => { for (const [u, v, k] of [[0.25, -0.3, 0], [0.4, 0.4, 1], [0.6, -0.1, 2], [0.75, 0.5, 3], [0.8, -0.5, 4], [0.92, 0.1, 5]]) { const q = bd.P(add(J.hip, [1.5, u * 14, 0])), wdt = 3 + u * 5; g.globalAlpha = 0.5 + 0.5 * Math.abs(Math.sin(t * 0.04 + k * 1.7)); g.fillStyle = '#fff6d8'; g.fillRect(q[0] + v * wdt, q[1], 0.7, 0.7); } g.globalAlpha = 1; });
        },
      }; }
  }

  // ================================================================ the rest of the cast, as figures with depth
  // Each has their own build, costume and way of standing (ART.md, "Character identity").
  {
    const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
    const mk = (id, blinkEvery, fig, idle, talk, react) => { A.defs[id] = { blinkEvery, fig, clips: { idle, talk: talk || ((t, n) => Object.assign(idle(t, n), { head: idle(t, n).head - 0.04 })), react: react || ((k, t, n) => Object.assign(idle(t, n), { hipY: -Math.sin(k * Math.PI) * 1.5, head: -0.15 })) } }; };
    const K0 = (o) => Object.assign({ thigh: 9.5, shin: 9.5, torso: 13.5, neck: 1.6, headR: 4.8, upper: 6.8, fore: 6.6, hipW: 2.2, shW: 4.0, legR: [2.5, 2.0, 1.4], armR: [1.7, 1.45, 1.15], pelvisR: 3.8, waistR: 3.1, chestR: 4.1, neckR: 1.3, boot: 0.6, foot: 4.0, armOut: 0.12 }, o);

    // ---- Wren, in scenes and conversations: the same figure she is in play
    A.defs.wren = { blinkEvery: 230, get fig() { const F = SH.wren.figure(SH.game.mortal); F.yaw = 0.62; F.footScale = 0.5; return F; },
      clips: { idle: t => P({ hipY: Math.sin(t * 0.06) * 0.4, lean: 0.03, head: -0.03, footF: [3, 0], footB: [-3, 0], armF: [-0.12, -0.3], armB: [0.2, -0.25], hyaw: Math.sin(t * 0.011) * 0.15 }),
        talk: t => P({ hipY: Math.sin(t * 0.06) * 0.4, lean: 0.04, head: -0.05, footF: [3, 0], footB: [-3, 0], armF: [-0.6 + Math.sin(t * 0.1) * 0.15, -1.1], armB: [0.2, -0.25] }),
        react: (k, t) => P({ hipY: -Math.sin(k * Math.PI) * 1.4, lean: -0.08, head: -0.12, footF: [3, 0], footB: [-3, 0], armF: [-0.9, -1.2], armB: [-0.3, -1.0] }) } };

    // ---- Lord Rowan of the Dawn House: warm, generous, holds on until it breaks. He stands square and open, chest
    // out, and reaches toward whoever he is talking to. A crown of morning rays; amber and cream; a cloak of gold.
    { const amber = '#b07a34', cream = '#fff0c0', gold = '#e8c070';
      mk('rowan', 250, {
        yaw: 0.85, headYaw: -0.05, footScale: 0.5, look: 0.1,
        K: K0({ thigh: 11, shin: 10.5, torso: 15, headR: 4.9, shW: 4.9, chestR: 4.9, waistR: 3.6, pelvisR: 4.1, legR: [2.7, 2.2, 1.5], armR: [1.9, 1.6, 1.25] }),
        pal: { skin: '#f2d8b8', top: amber, hips: '#8a5a22', legs: '#4a3420', boots: '#3a2a14', hair: '#e8c070', eye: '#4ac06a', sleeve: amber, brow: '#b8903a' },
        skirt: { top: 1, len: 7, r0: 4.2, r1: 5.4, col: amber, hem: cream }, belt: '#5a3a14', wristBand: cream, pauldron: true, pauldronCol: gold,
        torsoLines: [[0.5, 0.15, 0.95, cream, 0.6]],
        hair: [{ al: 2.7, p: -0.9, k: 0.32, r: 1.0 }, { al: 0.6, p: -0.95, k: 0.74, r: 0.52, bias: 3 }, { al: -0.3, p: -0.98, k: 0.72, r: 0.5, bias: 3 }, { al: 1.6, p: -0.4, k: 0.72, r: 0.55, bias: 3 }, { al: 2.4, p: 0.2, k: 0.62, r: 0.55, bias: -1 }],
        extra(bd, J) {
          // the crown of morning: rays standing out of a gold band; it gives off a warm light
          bd.fn(J.Hc[2] + J.K.headR * 1.6, g => {
                        for (let i = 0; i < 9; i++) { const al = -1.1 + i * 0.32, b = J.onHead(al, -0.62, 1.04), tp = J.onHead(al, -0.62 - 0.55 - (i % 2) * 0.25, 1.25); if (b[2] < -0.2) continue; g.strokeStyle = i % 2 ? '#ffd27a' : '#fff6d8'; g.lineWidth = 0.9; g.beginPath(); g.moveTo(b[0], b[1]); g.lineTo(tp[0], tp[1]); g.stroke(); }
            g.strokeStyle = gold; g.lineWidth = 0.9; g.beginPath(); let f = true; for (let al = -1.2; al <= 1.9; al += 0.25) { const q = J.onHead(al, -0.62, 1.03); if (q[2] < -0.15) continue; f ? g.moveTo(q[0], q[1]) : g.lineTo(q[0], q[1]); f = false; } g.stroke();
          });
          // a short cloak of gold, from both shoulders
          const top = add(J.chest, [-2, 0.5, 0]), a1 = bd.P(add(top, mul(J.side, 4.4))), a2 = bd.P(add(top, mul(J.side, -4.4))), b1 = bd.P(add(top, [-4, 19, 5])), b2 = bd.P(add(top, [-5, 19, -5]));
          bd.fn(Math.min(a1[2], a2[2]) - 3, g => { g.fillStyle = '#a8742c'; g.beginPath(); g.moveTo(a1[0], a1[1]); g.quadraticCurveTo(b1[0] + 2, (a1[1] + b1[1]) / 2, b1[0], b1[1]); g.lineTo(b2[0], b2[1]); g.quadraticCurveTo(b2[0], (a2[1] + b2[1]) / 2, a2[0], a2[1]); g.closePath(); g.fill(); g.strokeStyle = cream; g.lineWidth = 0.6; g.beginPath(); g.moveTo(b1[0], b1[1]); g.lineTo(b2[0], b2[1]); g.stroke(); });
        },
      },
      t => { const br = Math.sin(t * 0.03); return P({ hipY: br * 0.3, lean: -0.03, head: 0.02, footF: [4, 0], footB: [-4, 0], armF: [-0.35 + br * 0.03, -0.55], armB: [0.12, -0.3], hyaw: Math.sin(t * 0.009) * 0.12 }); },
      t => { const s = Math.sin(t * 0.08); return P({ lean: 0.04, head: 0.0, footF: [4, 0], footB: [-4, 0], armF: [-1.15 + s * 0.12, -0.35], armB: [0.12, -0.3] }); },     // he reaches toward you, palm open
      (k, t) => P({ lean: -0.06, head: -0.12, footF: [4, 0], footB: [-4, 0], armF: [-0.7, -1.5], armB: [-0.3, -1.4], hipY: -Math.sin(k * Math.PI) }));
    }

    // ---- Thane, keeper of the Library: a long scholar's robe, spectacles, a rolled star chart. He stoops, head
    // forward, as if reading something on the ground; now and then he pushes his spectacles up.
    { const robe = '#5a2232', top = '#6a2a3a', gold = '#e8c070';
      mk('thane', 200, {
        yaw: 0.62, headYaw: 0.1, footScale: 0.4, look: 0.1,
        K: K0({ robe: true, thigh: 10, shin: 10, torso: 14.4, headR: 4.6, shW: 3.9, chestR: 3.9, waistR: 3.4, pelvisR: 3.9 }),
        pal: { skin: '#8a5a3c', top, hips: robe, legs: robe, boots: robe, hair: '#9a9a9a', eye: '#3a2a1a', sleeve: top, brow: '#cfcfcf' },
        skirt: { top: 4, len: 18.5, r0: 3.9, r1: 6.0, col: robe, hem: gold, line: [[0.5, 0.05, 0.98, gold, 0.5]] }, belt: gold, wristBand: gold,
        hair: [{ al: 2.7, p: -0.55, k: 0.5, r: 0.85, col: '#bcbcbc' }, { al: 1.6, p: -0.3, k: 0.7, r: 0.5, bias: 3, col: '#bcbcbc' }],
        itemN(g) { g.fillStyle = '#e8dcc0'; g.fillRect(-1.2, -6, 2.4, 9); g.fillStyle = gold; g.fillRect(-1.2, -6, 2.4, 0.8); g.fillRect(-1.2, 2.2, 2.4, 0.8); g.fillStyle = '#2c3d74'; g.fillRect(-0.4, -3, 0.8, 0.8); g.fillRect(-0.4, 0, 0.8, 0.8); },
        extra(bd, J) {   // spectacles, gold, sitting on the nose
          bd.fn(J.Hc[2] + J.K.headR * 1.8, g => { for (const s of [1, -1]) { const q = J.onHead(s * 0.44, -0.12); if (q[2] < 0.1) continue; g.strokeStyle = gold; g.lineWidth = 0.5; g.beginPath(); g.ellipse(q[0], q[1], 1.6 * Math.min(1, q[2] * 1.2) + 0.2, 1.4, 0, 0, 6.3); g.stroke(); } const a = J.onHead(0.44, -0.12), b = J.onHead(-0.44, -0.12); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); });
        },
      },
      t => { const push = beat(t, 520, 50, 150); return P({ lean: 0.1, head: 0.2 - push * 0.15, footF: [3, 0], footB: [-3, 0], armF: [-0.5, -1.1], armB: mixA([0.15, -0.2], [-1.0, -2.4], push), hyaw: Math.sin(t * 0.008) * 0.1 }); },
      t => P({ lean: 0.06, head: 0.08 + Math.sin(t * 0.1) * 0.04, footF: [3, 0], footB: [-3, 0], armF: [-0.5, -1.1], armB: [-0.9 + Math.sin(t * 0.13) * 0.2, -1.2] }));   // he lectures with the free hand
    }

    // ---- Old Mirelle: a lamplighter's widow, now a painter of names. Small, stooped, a basket on her arm; she
    // sways a little as she stands, the way old people do.
    { const robe = '#3e345a', top = '#5a4a7a';
      mk('mirelle', 200, {
        yaw: 0.6, headYaw: 0.1, footScale: 0.4,
        K: K0({ robe: true, thigh: 8, shin: 8, torso: 11.5, headR: 4.6, shW: 3.5, chestR: 3.8, waistR: 3.6, pelvisR: 4.0 }),
        pal: { skin: '#e8c8a8', top, hips: robe, legs: robe, boots: robe, hair: '#d8d4e0', eye: '#3a2a1a', sleeve: top, brow: '#a8a4b8' },
        skirt: { top: 3, len: 14.5, r0: 4.0, r1: 5.8, col: robe, hem: '#f4f0e0' }, belt: '#2a2240',
        hair: [{ al: 2.9, p: -0.9, k: 0.4, r: 0.9 }, { al: 3.0, p: -0.6, k: 1.15, r: 0.6, col: '#c8c4d4' }],
        itemF(g) { g.fillStyle = '#a8743a'; g.beginPath(); g.ellipse(0, 2, 4, 2.6, 0, 0, Math.PI); g.fill(); g.strokeStyle = '#a8743a'; g.lineWidth = 0.7; g.beginPath(); g.arc(0, 2, 3.6, Math.PI, 0); g.stroke(); g.fillStyle = '#ffe9a8'; g.fillRect(-2, 1, 1.4, 1.4); g.fillStyle = '#9fe8ff'; g.fillRect(0.5, 0.6, 1.4, 1.4); },
      },
      t => { const s = Math.sin(t * 0.02); return P({ hipX: s * 0.6, lean: 0.16, head: 0.18, footF: [2, 0], footB: [-2, 0], armF: [-0.3, -0.8], armB: [-0.2, -1.4] }); });
    }

    // ---- Nessa: the older sister, sharp-tongued and protective. Weight on one hip, arms folded, the axe leaning
    // against her. When she talks she jabs her chin.
    { const dress = '#4a4a5a', top = '#5a5a6a';
      mk('nessa', 220, {
        yaw: 0.66, headYaw: 0.12, footScale: 0.5,
        K: K0({ robe: true, thigh: 9.5, shin: 9.5, torso: 13, headR: 4.6, shW: 3.6, chestR: 3.6, waistR: 2.8, pelvisR: 3.7 }),
        pal: { skin: '#f0d4c0', top, hips: dress, legs: dress, boots: dress, hair: '#2a1a14', eye: '#5a6a7a', sleeve: top, brow: '#2a1a14' },
        skirt: { top: 2.5, len: 17.5, r0: 3.7, r1: 5.2, col: dress, hem: '#8a8a9a' }, belt: '#3a2a1e',
        hair: [{ al: 2.7, p: -0.9, k: 0.32, r: 1.0 }, { al: 0.7, p: -0.95, k: 0.74, r: 0.5, bias: 3 }, { al: -0.2, p: -1.0, k: 0.72, r: 0.48, bias: 3 }, { al: 1.6, p: -0.3, k: 0.72, r: 0.55, bias: 3 }, { al: 2.6, p: 0.6, k: 0.75, r: 0.55, bias: -1 }, { al: 2.7, p: 1.1, k: 0.85, r: 0.45, bias: -1 }],
        itemN(g) { g.fillStyle = '#6a4a2a'; g.fillRect(-0.6, -2, 1.2, 15); g.fillStyle = '#9aa0b0'; g.beginPath(); g.moveTo(-0.6, 9); g.lineTo(3.6, 8); g.lineTo(3.6, 13); g.lineTo(-0.6, 12); g.fill(); g.fillStyle = '#d8dce8'; g.fillRect(3.2, 8, 0.6, 5); },
      },
      t => { const s = Math.sin(t * 0.03); return P({ hipX: 1.2, lean: -0.04, head: 0.02 + s * 0.02, footF: [3, 0], footB: [-3, 0], armF: [-0.2, -1.7], armB: [-0.05, -1.9] }); },
      t => P({ hipX: 1.2, lean: 0.02, head: -0.06 + Math.abs(Math.sin(t * 0.18)) * 0.08, footF: [3, 0], footB: [-3, 0], armF: [-0.2, -1.7], armB: [-0.05, -1.9] }));
    }

    // ---- Lissa: the youngest; small, gentle, a basket of seeds held in both hands; she rises on her toes and
    // fidgets with it.
    { const dress = '#3f6a3f', top = '#4a7a4a';
      mk('lissa', 180, {
        yaw: 0.6, headYaw: 0.15, footScale: 0.4, look: 0.2,
        K: K0({ robe: true, thigh: 7.5, shin: 7.5, torso: 11, headR: 4.6, shW: 3.1, chestR: 3.1, waistR: 2.6, pelvisR: 3.2, upper: 5.6, fore: 5.4 }),
        pal: { skin: '#f6dcc6', top, hips: dress, legs: dress, boots: dress, hair: '#b8864a', eye: '#6a9a5a', sleeve: top, brow: '#8a5a2a' },
        skirt: { top: 2.5, len: 13.5, r0: 3.2, r1: 4.6, col: dress, hem: '#c8e0a0' }, belt: '#2f5a2f',
        hair: [{ al: 2.7, p: -0.9, k: 0.32, r: 1.0 }, { al: 0.7, p: -0.95, k: 0.74, r: 0.5, bias: 3 }, { al: -0.25, p: -1.0, k: 0.72, r: 0.5, bias: 3 }, { al: 1.7, p: 0.1, k: 0.75, r: 0.6, bias: 3 }, { al: 2.8, p: 0.5, k: 0.85, r: 0.6, bias: -1 }],
        itemN(g) { g.fillStyle = '#a8743a'; g.fillRect(-3, 0, 6, 3.6); g.fillStyle = '#d9a060'; g.fillRect(-3, 0, 6, 0.8); g.fillStyle = '#8fd16b'; g.fillRect(-1.4, -1.4, 1.3, 1.6); g.fillRect(0.8, -1, 1.2, 1.3); },
        extra(bd, J) { bd.fn(J.Hc[2] + 9, g => { const q = J.onHead(1.0, -0.75, 1.05); if (q[2] < 0) return; g.fillStyle = '#ffd27a'; g.beginPath(); g.arc(q[0], q[1], 1.1, 0, 6.3); g.fill(); g.fillStyle = '#fff6d8'; g.fillRect(q[0] - 0.4, q[1] - 0.4, 0.8, 0.8); }); },   // a flower in her hair
      },
      t => { const up = Math.max(0, Math.sin(t * 0.05)); return P({ hipY: -up * 1.0, lean: 0.02, head: -0.1 + Math.sin(t * 0.04) * 0.06, footF: [1.5, 0], footB: [-1.5, 0], armF: [-0.55 + Math.sin(t * 0.09) * 0.08, -1.0], armB: [-0.5, -1.05] }); });
    }

    // ---- Corvin the pawnbroker: portly, careful, his scales at his belt. He rubs his hands.
    { const coat = '#5a4a2a';
      mk('corvin', 240, {
        yaw: 0.7, headYaw: 0.05, footScale: 0.5,
        K: K0({ thigh: 9, shin: 9, torso: 13, headR: 4.8, shW: 4.4, chestR: 5.2, waistR: 5.4, pelvisR: 5.0, legR: [2.7, 2.2, 1.5] }),
        pal: { skin: '#e8c8a8', top: coat, hips: '#3a3020', legs: '#3a3020', boots: '#1c160c', hair: '#6a5a4a', eye: '#3a2a1a', sleeve: coat, brow: '#4a3e32' },
        skirt: { top: 1, len: 8, r0: 5.0, r1: 5.4, col: coat, hem: '#c8a050' }, belt: '#2a2010',
        hair: [{ al: 2.8, p: -0.4, k: 0.55, r: 0.8 }, { al: 1.6, p: -0.3, k: 0.7, r: 0.5, bias: 3 }],
        extra(bd, J) {
          bd.fn(J.Hc[2] + J.K.headR * 1.8, g => { for (const s of [1, -1]) { const q = J.onHead(s * 0.44, -0.12); if (q[2] < 0.1) continue; g.strokeStyle = '#c8a050'; g.lineWidth = 0.5; g.beginPath(); g.arc(q[0], q[1], 1.3, 0, 6.3); g.stroke(); } });
          const sc = bd.P(add(J.hip, [3.5, -1, 3.5])); bd.fn(sc[2] + 5, g => { g.strokeStyle = '#c8a050'; g.lineWidth = 0.5; g.beginPath(); g.moveTo(sc[0] - 3, sc[1]); g.lineTo(sc[0] + 3, sc[1]); g.moveTo(sc[0], sc[1] - 1); g.lineTo(sc[0], sc[1]); g.stroke(); for (const d of [-3, 3]) { g.beginPath(); g.moveTo(sc[0] + d, sc[1]); g.lineTo(sc[0] + d - 1, sc[1] + 3); g.lineTo(sc[0] + d + 1, sc[1] + 3); g.closePath(); g.stroke(); } });   // his scales
        },
      },
      t => { const rub = Math.sin(t * 0.25) * beat(t, 300, 80, 40); return P({ lean: 0.05, head: 0.05, footF: [3, 0], footB: [-3, 0], armF: [-0.7 + rub * 0.1, -1.3], armB: [-0.6 - rub * 0.1, -1.35] }); });
    }

    // ---- Vael, the Eclipse: tall and almost perfectly still. A black gown that pools on the ground, a crown of black
    // glass, and behind her head the sun she put out. When she moves, it is only her head, slowly.
    { const gown = '#0e0c1c', top = '#1a1630';
      mk('queen', 400, {
        yaw: 0.9, headYaw: -0.1, footScale: 0.3, look: 0,
        K: K0({ robe: true, thigh: 12, shin: 12, torso: 16, neck: 2.6, headR: 4.6, shW: 3.6, chestR: 3.6, waistR: 2.6, pelvisR: 3.6, upper: 8, fore: 8 }),
        pal: { skin: '#e8e4f2', top, hips: gown, legs: gown, boots: gown, hair: '#0c0a16', eye: '#e8e0ff', sleeve: top, brow: '#0c0a16', lips: '#5a3a8a' },
        skirt: { top: 3, len: 24, r0: 3.6, r1: 8.5, col: gown, hem: '#8a7ad0', flare: 1.8 }, belt: '#6a5aa8',
        hair: [{ al: 2.7, p: -0.9, k: 0.32, r: 1.0 }, { al: 0.6, p: -0.98, k: 0.72, r: 0.5, bias: 3 }, { al: -0.4, p: -0.98, k: 0.72, r: 0.5, bias: 3 }, { al: 1.6, p: 0.2, k: 0.72, r: 0.6, bias: 3 }, { al: 2.6, p: 0.9, k: 0.85, r: 0.7, bias: -1 }, { al: -1.6, p: 0.2, k: 0.72, r: 0.6, bias: -2 }],
        extra(bd, J) {
          const c = bd.P(add(J.hc, [-1.5, 0, 0]));
          bd.fn(c[2] - 8, g => {   // the sun she put out: a black disc with a cold corona, behind her head
            for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12 + J.t * 0.002, r0 = 9.5, r1 = 12 + (i % 3) * 2.5; g.strokeStyle = 'rgba(200,184,255,' + (i % 2 ? 0.35 : 0.6) + ')'; g.lineWidth = 0.6; g.beginPath(); g.moveTo(c[0] + Math.cos(a) * r0, c[1] + Math.sin(a) * r0); g.lineTo(c[0] + Math.cos(a) * r1, c[1] + Math.sin(a) * r1); g.stroke(); }
            g.fillStyle = '#05040a'; g.beginPath(); g.arc(c[0], c[1], 9, 0, 6.3); g.fill(); g.strokeStyle = 'rgba(232,224,255,0.85)'; g.lineWidth = 0.7; g.beginPath(); g.arc(c[0], c[1], 9, 0, 6.3); g.stroke();
          });
          bd.fn(J.Hc[2] + J.K.headR * 1.6, g => { for (let i = 0; i < 7; i++) { const al = -1.0 + i * 0.4, b = J.onHead(al, -0.62, 1.03), tp = J.onHead(al, -0.62 - 0.45 - (i % 2) * 0.3, 1.2); if (b[2] < -0.2) continue; g.fillStyle = '#1a1626'; g.beginPath(); g.moveTo(b[0] - 0.7, b[1]); g.lineTo(tp[0], tp[1]); g.lineTo(b[0] + 0.7, b[1]); g.fill(); g.strokeStyle = '#c8b8ff'; g.lineWidth = 0.3; g.beginPath(); g.moveTo(b[0] - 0.6, b[1]); g.lineTo(tp[0], tp[1]); g.stroke(); } });   // her crown of black glass
        },
      },
      t => P({ lean: -0.02, head: 0.05 + Math.sin(t * 0.008) * 0.06, footF: [1, 0], footB: [-1, 0], armF: [-0.25, -0.5], armB: [-0.25, -0.6], hyaw: Math.sin(t * 0.006) * 0.25 }),
      t => P({ lean: -0.03, head: 0.02, footF: [1, 0], footB: [-1, 0], armF: [-0.8, -0.9], armB: [-0.25, -0.6] }),
      (k, t) => P({ lean: -0.02, head: -0.08, footF: [1, 0], footB: [-1, 0], armF: [-0.25, -0.5], armB: [-0.25, -0.6] }));   // nothing startles her
    }
  }
})(window.SH = window.SH || {});

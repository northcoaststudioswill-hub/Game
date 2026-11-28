// Starhaven — figures with depth. A character is a small skeleton in three dimensions, turned a little toward the
// eye, and built of rounded volumes (limbs, a chest, a head) that are each shaded as a round thing under one light.
// Nothing here is a sprite: every frame is posed from joint angles, so people turn through the front, twist at the
// waist when they strike, and their near and far limbs part as they move.
//
// Body space: X forward (the way they face), Y down (feet at 0, up is negative), Z toward their right side, which
// is the near side when they face screen-right. Angles as elsewhere: 0 points down, negative swings forward.
(function (SH) {
  const B = SH.body3 = {};
  const LX = -0.5, LY = -0.86;                 // toward the light, on screen: above and a little behind the eye's left
  const cache = new Map();
  const sh = (c, k) => { const key = c + k; let v = cache.get(key); if (!v) { v = SH.shade(c, k); cache.set(key, v); } return v; };
  const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  const mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
  const rotY = (v, a) => { const c = Math.cos(a), s = Math.sin(a); return [v[0] * c - v[2] * s, v[1], v[0] * s + v[2] * c]; };
  B.proj = (P, yaw) => { const c = Math.cos(yaw), s = Math.sin(yaw); return [P[0] * c - P[2] * s, P[1], P[0] * s + P[2] * c]; };

  // ---- the hand-drawn look: flat colour, one hard-edged shadow on the side away from the light, a thin lit edge,
  // and an ink line in a deep tone of the colour itself (not black), as an illustrator inks. addPath(dx, dy) adds the
  // shape's outline as a closed subpath, shifted; shadow and light are what is left of the shape when it is shifted.
  function cel(g, addPath, c, R, o) {
    o = o || {};
    g.beginPath(); addPath(0, 0); g.fillStyle = c; g.fill();
    g.save(); g.beginPath(); addPath(0, 0); g.clip();
    const D = R * (o.shade || 0.5), d = R * 0.16;
    g.beginPath(); addPath(0, 0); addPath(LX * D, LY * D); g.fillStyle = sh(c, 0.68); g.fill('evenodd');
    g.beginPath(); addPath(0, 0); addPath(LX * D * 2.2, LY * D * 2.2); g.fillStyle = sh(c, 0.56); g.globalAlpha = 0.6; g.fill('evenodd'); g.globalAlpha = 1;   // the core of the shadow, deepest at the edge
    g.beginPath(); addPath(0, 0); addPath(-LX * d, -LY * d); g.fillStyle = sh(c, 1.22); g.fill('evenodd');
    g.restore();
    g.beginPath(); addPath(0, 0); g.strokeStyle = o.ink || sh(c, 0.3); g.lineWidth = o.inkW || 0.42; g.lineJoin = 'round'; g.stroke();
  }
  // ---- volumes: each is drawn as a round thing under one light, inked, so limbs part from the body
  function drawCap(g, v) {
    const ax = v.a[0], ay = v.a[1], bx = v.b[0], by = v.b[1], ra = v.ra, rb = v.rb;
    let dx = bx - ax, dy = by - ay; const L = Math.hypot(dx, dy) || 0.001; dx /= L; dy /= L;
    const nx = -dy, ny = dx, lit = (nx * LX + ny * LY) >= 0 ? 1 : -1, R = Math.max(ra, rb), mx = (ax + bx) / 2, my = (ay + by) / 2, c = v.col;
    const ang = Math.atan2(dy, dx), flat = v.o && v.o.flat;
    const addPath = (ox, oy) => {
      g.moveTo(ax + ox + Math.cos(ang + Math.PI / 2) * ra, ay + oy + Math.sin(ang + Math.PI / 2) * ra);
      g.arc(ax + ox, ay + oy, ra, ang + Math.PI / 2, ang + Math.PI * 1.5);
      if (flat) { g.lineTo(bx + ox - nx * rb, by + oy - ny * rb); g.lineTo(bx + ox + nx * rb, by + oy + ny * rb); }   // cloth ends in a cut hem, not a round end
      else g.arc(bx + ox, by + oy, rb, ang - Math.PI / 2, ang + Math.PI / 2);
      g.closePath();
    };
    cel(g, addPath, c, R);
    if (v.o && v.o.band) for (const [u, w, col] of v.o.band) {   // a band round the limb (a cuff, a belt, a wrap)
      const px = ax + (bx - ax) * u, py = ay + (by - ay) * u, r = ra + (rb - ra) * u + 0.15;
      g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'butt'; g.beginPath(); g.moveTo(px - nx * r, py - ny * r); g.lineTo(px + nx * r, py + ny * r); g.stroke();
      g.strokeStyle = 'rgba(255,255,255,0.35)'; g.lineWidth = w * 0.3; g.beginPath(); g.moveTo(px + nx * r * lit * 0.3, py + ny * r * lit * 0.3); g.lineTo(px + nx * r * lit, py + ny * r * lit); g.stroke();
    }
  }
  function drawBall(g, v) {
    const cx = v.c[0], cy = v.c[1], r = v.r, ry = v.ry, c = v.col;
    const addPath = (ox, oy) => { g.moveTo(cx + ox + r * Math.cos(v.rot || 0), cy + oy + r * Math.sin(v.rot || 0)); g.ellipse(cx + ox, cy + oy, r, ry, v.rot || 0, 0, 6.2832); g.closePath(); };
    cel(g, addPath, c, Math.max(r, ry), { shade: v.skin ? 0.34 : 0.5 });
  }
  // A shell: a garment or a torso as one continuous surface, made of cross-sections along a spine. Each section is an
  // ellipse (half-depth dx front to back, half-width dz side to side); seen from the figure's turn, its edge on screen
  // is where that ellipse's outline falls, so a chest is broad from the front and deep from the side, as a chest is.
  function drawShell(g, v) {
    const S = v.secs, n = S.length, Lp = [], Rp = [];
    for (let i = 0; i < n; i++) {
      const s = S[i], a = Math.min(n - 1, i + 1), b = Math.max(0, i - 1), dx = S[a].c[0] - S[b].c[0], dy = S[a].c[1] - S[b].c[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
      Lp.push([s.c[0] - nx * s.hw, s.c[1] - ny * s.hw]); Rp.push([s.c[0] + nx * s.hw, s.c[1] + ny * s.hw]);
    }
    const addPath = (ox, oy) => {
      const L2 = Lp.map(p => [p[0] + ox, p[1] + oy]), R2 = Rp.map(p => [p[0] + ox, p[1] + oy]), Sc = S.map(s => [s.c[0] + ox, s.c[1] + oy]);
      g.moveTo(L2[0][0], L2[0][1]);
      for (let i = 1; i < n; i++) { const p = L2[i - 1], q = L2[i]; g.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2); }
      g.lineTo(L2[n - 1][0], L2[n - 1][1]);
      if (v.o.round) g.quadraticCurveTo(Sc[n - 1][0] + (Sc[n - 1][0] - Sc[n - 2][0]) * 0.6, Sc[n - 1][1] + (Sc[n - 1][1] - Sc[n - 2][1]) * 0.6, R2[n - 1][0], R2[n - 1][1]); else g.lineTo(R2[n - 1][0], R2[n - 1][1]);
      for (let i = n - 1; i > 0; i--) { const p = R2[i], q = R2[i - 1]; g.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2); }
      g.lineTo(R2[0][0], R2[0][1]);
      if (v.o.roundTop) g.quadraticCurveTo(Sc[0][0] - (Sc[1][0] - Sc[0][0]) * 0.5, Sc[0][1] - (Sc[1][1] - Sc[0][1]) * 0.5, L2[0][0], L2[0][1]);
      g.closePath();
    };
    const path = () => {
      g.beginPath(); g.moveTo(Lp[0][0], Lp[0][1]);
      for (let i = 1; i < n; i++) { const p = Lp[i - 1], q = Lp[i]; g.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2); }
      g.lineTo(Lp[n - 1][0], Lp[n - 1][1]);
      if (v.o.round) g.quadraticCurveTo(S[n - 1].c[0] + (S[n - 1].c[0] - S[n - 2].c[0]) * 0.6, S[n - 1].c[1] + (S[n - 1].c[1] - S[n - 2].c[1]) * 0.6, Rp[n - 1][0], Rp[n - 1][1]); else g.lineTo(Rp[n - 1][0], Rp[n - 1][1]);
      for (let i = n - 1; i > 0; i--) { const p = Rp[i], q = Rp[i - 1]; g.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2); }
      g.lineTo(Rp[0][0], Rp[0][1]);
      if (v.o.roundTop) g.quadraticCurveTo(S[0].c[0] - (S[1].c[0] - S[0].c[0]) * 0.5, S[0].c[1] - (S[1].c[1] - S[0].c[1]) * 0.5, Lp[0][0], Lp[0][1]);
      g.closePath();
    };
    // light across the shell, from its lit edge to its shadowed one, measured at its widest section
    let wi = 0; for (let i = 1; i < n; i++) if (S[i].hw > S[wi].hw) wi = i;
    const s = S[wi], Lw = Lp[wi], Rw = Rp[wi], litR = ((Rw[0] - Lw[0]) * LX + (Rw[1] - Lw[1]) * LY) > 0, c = v.col;
    cel(g, addPath, c, s.hw, { inkW: 0.001 });
    // what the garment carries: folds that run along it, bands across it, a hem
    g.save(); path(); g.clip();
    const at = (u, side) => { const f = u * (n - 1), i = Math.min(n - 2, Math.floor(f)), k = f - i, P1 = side < 0 ? Lp : Rp; return [P1[i][0] + (P1[i + 1][0] - P1[i][0]) * k, P1[i][1] + (P1[i + 1][1] - P1[i][1]) * k]; };
    const cross = (u, w) => { const l = at(u, -1), r = at(u, 1); return [l[0] + (r[0] - l[0]) * w, l[1] + (r[1] - l[1]) * w]; };
    for (const f of v.o.folds || []) { const [w, u0, u1, col] = f; g.strokeStyle = col || 'rgba(8,6,24,0.32)'; g.lineWidth = 0.55; g.beginPath(); const p0 = cross(u0, w), p1 = cross((u0 + u1) / 2, w + 0.04), p2 = cross(u1, w + 0.08); g.moveTo(p0[0], p0[1]); g.quadraticCurveTo(p1[0], p1[1], p2[0], p2[1]); g.stroke(); }
    for (const b of v.o.bands || []) { const [u, w, col] = b, l = at(u, -1), r = at(u, 1); g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(l[0], l[1]); g.lineTo(r[0], r[1]); g.stroke(); g.strokeStyle = 'rgba(255,255,255,0.28)'; g.lineWidth = w * 0.3; g.beginPath(); g.moveTo(l[0], l[1] - w * 0.3); g.lineTo(r[0], r[1] - w * 0.3); g.stroke(); }
    if (v.o.line) for (const [w, u0, u1, col, lw] of v.o.line) { const p0 = cross(u0, w), p1 = cross(u1, w); g.strokeStyle = col; g.lineWidth = lw || 0.5; g.beginPath(); g.moveTo(p0[0], p0[1]); g.lineTo(p1[0], p1[1]); g.stroke(); }
    if (v.o.after) v.o.after(g, cross);
    g.restore();
    path(); g.strokeStyle = sh(c, 0.3); g.lineWidth = 0.42; g.lineJoin = 'round'; g.stroke();
    if (v.o.hem) { g.strokeStyle = v.o.hem; g.lineWidth = 0.8; g.beginPath(); g.moveTo(Lp[n - 1][0], Lp[n - 1][1]); g.lineTo(Rp[n - 1][0], Rp[n - 1][1]); g.stroke(); }
  }
  // The list a figure is built into. Everything is added in body space and projected here.
  function Build(yaw) {
    const L = [];
    const P = p => B.proj(p, yaw);
    return {
      L, P,
      cap(a, b, ra, rb, col, o) { const A = P(a), Bq = P(b); L.push({ k: 0, a: A, b: Bq, ra, rb, col, o, d: (A[2] + Bq[2]) / 2 + ((o && o.bias) || 0) }); },
      ball(c, r, col, o) { const C = P(c); L.push({ k: 1, c: C, r, ry: (o && o.ry) || r, rot: o && o.rot, col, skin: o && o.skin, d: C[2] + ((o && o.bias) || 0) }); },
      fn(d, fn) { L.push({ k: 2, d, fn }); },
      // secs: [{ p: body-space centre, dx, dz, tw: extra turn }]
      shell(secs, col, o) { const pr = secs.map(s => { const C = P(s.p), a = yaw + (s.tw || 0); return { c: C, hw: Math.sqrt(Math.pow(s.dx * Math.cos(a), 2) + Math.pow(s.dz * Math.sin(a), 2)) }; }); L.push({ k: 3, secs: pr, col, o: o || {}, d: pr.reduce((m, s) => m + s.c[2], 0) / pr.length + ((o && o.bias) || 0) }); },
      draw(g) { L.sort((u, v) => u.d - v.d); for (const v of L) { if (v.k === 0) drawCap(g, v); else if (v.k === 1) drawBall(g, v); else if (v.k === 3) drawShell(g, v); else v.fn(g); } },
    };
  }

  // a limb of two bones in body space: returns the joint and the end
  function limb(root, a1, a2, l1, l2, out, tw) {
    const d1 = rotY([-Math.sin(a1) * Math.cos(out), Math.cos(a1) * Math.cos(out), Math.sin(out)], tw || 0);
    const d2 = rotY([-Math.sin(a1 + a2) * Math.cos(out * 0.5), Math.cos(a1 + a2) * Math.cos(out * 0.5), Math.sin(out * 0.5)], tw || 0);
    const mid = add(root, mul(d1, l1)); return [mid, add(mid, mul(d2, l2)), d2];
  }

  // ---------------------------------------------------------------- the figure
  // F: { K: proportions, pal: colours, and optional costume hooks }. S: the pose (as wren.js and actors.js make them).
  // o: { yaw, twist, headYaw, t, blink, mouth, itemN(g, ang), itemF(g, ang) }.
  B.draw = function (g, F, S, o) {
    const K = F.K, pal = F.pal, yaw = o.yaw, tw = o.twist || 0, bd = Build(yaw), t = o.t || 0;
    const lean = S.lean || 0, up = [Math.sin(lean), -Math.cos(lean), 0], fwd = [Math.cos(lean), Math.sin(lean), 0];
    const hip = [(S.ox || 0) + (S.hipX || 0), -(K.thigh + K.shin) + (S.crouch || 0) + (S.hipY || 0) + (K.sink || 0), 0];
    const chest = add(hip, mul(up, K.torso)), side = rotY([0, 0, 1], tw);
    const J = { hip, chest, up, fwd, side, yaw, tw, t, S, K, pal, bd };
    // legs (or a robe)
    const legs = [];
    if (!K.robe) for (const [sgn, ang, far] of [[1, S.legF, false], [-1, S.legB, true]]) {
      const root = add(hip, [0, 0, sgn * K.hipW]), [knee, ankle, d2] = limb(root, ang[0], ang[1], K.thigh, K.shin, sgn * 0.05, 0);
      const lc = far ? sh(pal.legs, 0.82) : pal.legs, bc = far ? sh(pal.boots, 0.8) : pal.boots;
      bd.cap(root, knee, K.legR[0], K.legR[1], lc);
      bd.cap(knee, ankle, K.legR[1], K.legR[2], lc);
      const bootTop = add(knee, mul(d2, K.shin * (1 - K.boot)));
      bd.cap(bootTop, ankle, K.legR[1] * 0.98 + 0.25, K.legR[2] + 0.35, bc, { bias: 0.05, band: F.bootBand ? [[0.02, 0.9, F.bootBand]] : null });
      const fd = [d2[1], -d2[0], 0];                         // the foot points where the shin's front faces
      bd.cap(add(ankle, [-0.4, -K.legR[2] * 0.6, 0]), add(add(ankle, mul(fd, K.foot)), [0, -K.legR[2] * 0.45, 0]), K.legR[2] + 0.3, K.legR[2] * 0.85, bc, { bias: 0.06 });
      if (F.knee && !far) bd.ball(add(knee, [0.7, 0, sgn * 0.4]), K.legR[1] + 0.55, F.knee, { bias: 0.1 });
      legs.push({ root, knee, ankle });
    }
    J.legs = legs;
    // pelvis, belly, chest: three rounded masses, the chest turned by the twist
    // the torso: one surface from the seat to the shoulders; deeper at the chest than the waist, broad at the shoulders
    { const T = K.torso, dep = K.depth || 0.72, tws = u => tw * u;
      const sec = (h, rw, u) => ({ p: add(hip, mul(up, T * h)), dx: rw * dep, dz: rw, tw: tws(u) });
      const tb = (F.torsoBands || []).map(b => b), bands = F.belt ? [[0.2, 1.6, F.belt]].concat(tb) : tb;
      bd.shell([sec(-0.12, K.pelvisR * 0.9, 0), sec(0.12, K.pelvisR, 0.1), sec(0.38, K.waistR, 0.4), sec(0.62, K.chestR * 0.96, 0.7), sec(0.84, K.chestR, 0.9), sec(1.0, K.shW + K.armR[0] * 0.55, 1)],
        pal.top, { roundTop: true, bands, folds: F.torsoFolds, line: F.torsoLines, after: F.torsoAfter ? (g, cross) => F.torsoAfter(g, cross, J) : null }); }
    if (F.skirt) { const s = F.skirt, dep = s.dep || 0.85, N = 5, secs = [];
      for (let i = 0; i < N; i++) { const u = i / (N - 1), r = s.r0 + (s.r1 - s.r0) * Math.pow(u, s.flare || 1); secs.push({ p: add(add(hip, mul(up, (s.top || 0) - (s.top + s.len) * u)), [(s.back || 0) * u * u - (S.ox ? 0 : 0) + (s.sway ? s.sway(u, J) : 0), 0, 0]), dx: r * dep, dz: r, tw: 0 }); }
      bd.shell(secs, s.col || pal.top, { hem: s.hem, bias: s.bias != null ? s.bias : 0.05, folds: s.folds || [[0.25, 0.1, 1], [0.5, 0.2, 1], [0.75, 0.1, 1]], line: s.line }); }
    // arms: the near one and the far one, their roots carried round by the twist
    const arms = [];
    for (const [sgn, ang, far] of [[1, S.armF, false], [-1, S.armB, true]]) {
      const root = add(add(chest, mul(side, sgn * K.shW)), mul(up, -1.2));
      const [elbow, wrist, d2] = limb(root, lean + ang[0], ang[1], K.upper, K.fore, sgn * (K.armOut != null ? K.armOut : 0.14), tw);
      const ac = far ? sh(pal.sleeve || pal.top, 0.8) : (pal.sleeve || pal.top), fc = far ? sh(pal.fore || pal.sleeve || pal.top, 0.8) : (pal.fore || pal.sleeve || pal.top);
      bd.ball(root, K.armR[0] + 0.25, ac, { bias: sgn * 0.01 });
      bd.cap(root, elbow, K.armR[0], K.armR[1], ac);
      bd.cap(elbow, wrist, K.armR[1] + (K.cuff || 0) * 0.3, K.armR[2] + (K.cuff || 0), fc, { band: F.wristBand ? [[0.1, 0.55, F.wristBand], [0.9, 0.55, F.wristBand]] : null });
      if (!F.noHands) { const hc = far ? sh(pal.skin, 0.82) : pal.skin, h0 = add(wrist, mul(d2, K.armR[2] * 0.4)), h1 = add(wrist, mul(d2, K.armR[2] * 2.1)); bd.cap(h0, h1, K.armR[2] + 0.2, K.armR[2] * 0.75, hc, { bias: 0.02 }); bd.ball(add(add(h0, mul(d2, 0.6)), add(mul(fwd, 0.9), mul(side, sgn * 0.3))), K.armR[2] * 0.55, hc, { bias: 0.03 }); }
      if (F.pauldron && (!far || F.pauldron === 'both')) bd.ball(add(root, add(mul(up, 0.9), mul(side, sgn * 0.5))), K.armR[0] + 1.15, far ? sh(F.pauldronCol, 0.8) : F.pauldronCol, { ry: K.armR[0] + 0.5, bias: sgn * 0.3 });
      const hand = add(wrist, mul(d2, K.armR[2] * 1.2)), hp = bd.P(hand), wp = bd.P(wrist), ep = bd.P(elbow);
      const item = far ? o.itemF : o.itemN;
      if (item) bd.fn(hp[2] + 0.4, gg => { gg.save(); gg.translate(hp[0], hp[1]); item(gg, Math.atan2(wp[1] - ep[1], wp[0] - ep[0])); gg.restore(); });
      arms.push({ root, elbow, wrist, hand, far });
    }
    J.arms = arms;
    // neck and head
    const neckTop = add(chest, mul(up, K.neck)), hc = add(add(neckTop, mul(up, K.headR * 0.82)), mul(fwd, K.headR * 0.14));
    bd.cap(add(chest, mul(up, -0.6)), neckTop, K.neckR + 0.2, K.neckR, sh(pal.skin, 0.86));
    const hyaw = yaw + tw * 0.6 + (o.headYaw || 0), R = K.headR, Hc = bd.P(hc), pitch = (S.head || 0);
    J.hc = hc; J.Hc = Hc; J.hyaw = hyaw;
    bd.ball(hc, R, pal.skin, { ry: R * 1.06, skin: true });
    // a point on the head, by how far round from the front (toward the near side is positive) and how far down
    const onHead = (al, p, k) => { const cp = Math.cos(p + pitch), X = cp * Math.cos(al), Z = cp * Math.sin(al), Y = Math.sin(p + pitch) * 1.06; return [Hc[0] + (X * Math.cos(hyaw) - Z * Math.sin(hyaw)) * R * (k || 1), Hc[1] + Y * R * (k || 1), X * Math.sin(hyaw) + Z * Math.cos(hyaw)]; };
    J.onHead = onHead;
    // hair: rounded masses set on the skull in the head's own space, so it turns with the head
    for (const h of F.hair || []) { const q = onHead(h.al, h.p, h.k); bd.L.push({ k: 1, c: [q[0], q[1], 0], r: h.r * R, ry: (h.ry || h.r) * R, rot: 0, col: h.col || pal.hair, d: Hc[2] + q[2] * R * (h.k || 1) + (h.bias || 0) }); }
    if (F.hairBack) bd.fn(Hc[2] - R * 1.2, gg => F.hairBack(gg, J, o));
    bd.fn(Hc[2] + R * 1.5, gg => face(gg, F, J, o));
    if (F.hairFront) bd.fn(Hc[2] + R * 1.7, gg => F.hairFront(gg, J, o));
    if (F.extra) F.extra(bd, J, o);
    bd.draw(g);
    return J;
  };

  // The face, laid on the head where the head's turn puts it: features narrow as they turn away, and vanish behind.
  function face(g, F, J, o) {
    const pal = F.pal, R = J.K.headR, on = J.onHead, skD = sh(pal.skin, 0.8);
    const feat = (al, p, fn) => { const q = on(al, p); if (q[2] > 0.06) fn(q[0], q[1], Math.min(1, q[2] * 1.25)); };
    // the ear, on the near side
    feat(1.62, 0.02, (x, y, k) => { g.fillStyle = sh(pal.skin, 0.9); g.beginPath(); g.ellipse(x, y, 0.9 * k + 0.3, 1.5, 0, 0, 6.3); g.fill(); g.fillStyle = skD; g.fillRect(x - 0.2, y - 0.6, 0.5, 1.2); });
    if (F.noFace) return;
    // the nose: a small wedge standing off the front of the face
    { const q = on(0, 0.18), tip = on(0, 0.2, 1.2); if (q[2] > -0.5) { g.fillStyle = skD; g.beginPath(); g.moveTo(q[0], q[1] - 1.1); g.lineTo(tip[0], tip[1] + 0.3); g.lineTo(q[0] - 0.2, q[1] + 0.9); g.fill(); } }
    for (const sgn of [1, -1]) feat(sgn * 0.44, -0.12, (x, y, k) => {
      const es = F.eyeScale || 1, w = (1.45 * k + 0.1) * es;
      g.strokeStyle = pal.brow || pal.hair; g.lineWidth = F.browW || 0.7; g.beginPath(); g.moveTo(x - w, y - 2.0 + (F.browTilt || 0) * sgn); g.lineTo(x + w, y - 2.15 - (F.browTilt || 0) * sgn); g.stroke();
      if (o.blink) { g.strokeStyle = sh(pal.skin, 0.5); g.lineWidth = 0.55; g.beginPath(); g.moveTo(x - w, y); g.lineTo(x + w, y); g.stroke(); return; }
      const eh = 1.15 * es, look = (o.look || 0) * k, ir = Math.min(w * 0.82, 0.98 * es);
      g.save(); g.beginPath(); g.moveTo(x - w, y + 0.1); g.quadraticCurveTo(x - w * 0.1, y - eh * 1.35, x + w, y - 0.15); g.quadraticCurveTo(x + w * 0.1, y + eh * 1.05, x - w, y + 0.1); g.closePath();
      g.fillStyle = '#fbf7ee'; g.fill(); g.clip();
      g.fillStyle = sh(pal.eye, 0.62); g.beginPath(); g.ellipse(x + 0.3 * k + look, y, ir, ir * 1.05, 0, 0, 6.3); g.fill();      // the iris: a dark ring
      g.fillStyle = pal.eye; g.beginPath(); g.ellipse(x + 0.3 * k + look, y + ir * 0.12, ir * 0.78, ir * 0.82, 0, 0, 6.3); g.fill();
      g.fillStyle = sh(pal.eye, 1.45); g.beginPath(); g.ellipse(x + 0.3 * k + look, y + ir * 0.4, ir * 0.55, ir * 0.35, 0, 0, 6.3); g.fill();   // light pooled in the lower iris
      g.fillStyle = '#100c1c'; g.beginPath(); g.ellipse(x + 0.35 * k + look, y, ir * 0.42, ir * 0.48, 0, 0, 6.3); g.fill();
      g.fillStyle = 'rgba(30,20,40,0.35)'; g.fillRect(x - w, y - eh * 1.4, w * 2, eh * 0.55);                                  // the lid's shadow on the eye
      g.restore();
      g.fillStyle = '#ffffff'; g.beginPath(); g.arc(x + 0.55 * k + look - ir * 0.25, y - ir * 0.35, ir * 0.24, 0, 6.3); g.fill(); g.fillRect(x + 0.2 * k + look + ir * 0.2, y + ir * 0.25, ir * 0.14, ir * 0.14);
      g.strokeStyle = pal.lash || '#2a1c18'; g.lineWidth = 0.62 * es; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - w - 0.15, y + 0.05); g.quadraticCurveTo(x - w * 0.1, y - eh * 1.42, x + w + 0.25, y - 0.3); g.stroke();   // the upper lid, inked heavy
      if (F.lashes) { g.lineWidth = 0.4; g.beginPath(); g.moveTo(x + w * 0.95, y - 0.25); g.lineTo(x + w + 0.8, y - 0.9); g.moveTo(x + w * 0.55, y - eh * 0.95); g.lineTo(x + w * 0.8, y - eh * 1.5); g.stroke(); }
    });
    feat(0.5, 0.36, (x, y, k) => { g.globalAlpha = 0.26; g.fillStyle = '#ff7a8a'; g.beginPath(); g.ellipse(x, y, 1.5 * k, 0.9, 0, 0, 6.3); g.fill(); g.globalAlpha = 1; });
    if (F.freckles && o.freckles) for (const [al, p] of [[0.2, 0.26], [0.36, 0.32], [0.52, 0.27], [0.3, 0.4], [0.62, 0.38], [-0.2, 0.28]]) feat(al, p, (x, y) => { g.fillStyle = '#ffe9a8'; g.fillRect(x - 0.25, y - 0.25, 0.5, 0.5); });
    if (!F.beard) feat(0.1, 0.62, (x, y, k) => { if (o.mouth) { g.fillStyle = '#3a1418'; g.beginPath(); g.ellipse(x, y + 0.2, 1.0 * k + 0.2, 0.8, 0, 0, 6.3); g.fill(); } else { g.fillStyle = pal.lips || sh(pal.skin, 0.6); g.fillRect(x - 0.9 * k - 0.1, y - 0.2, 1.8 * k + 0.2, 0.5); } });
  }
  B.cel = cel;   // for things a figure draws by hand (hair, cloaks)
  B.Build = Build; B.limb = limb; B.add = add; B.mul = mul; B.rotY = rotY; B.sh = sh;
})(window.SH = window.SH || {});

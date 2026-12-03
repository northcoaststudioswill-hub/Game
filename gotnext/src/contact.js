// GOT NEXT — 0.44: hands and bodies at the ball. All of it is automatic: where you are, which way you are going and your
// Strength / Handles / Steal decide it, and LT (body up on D) leans into it harder. Street rules: almost nothing is called.
//   the handler:   ARM BAR (the off arm fends off a man reaching in), RIP THROUGH (a held ball swept low across the body
//                  away from a swipe), a pull-away when he sees the swipe coming
//   the defender:  HAND CHECK & RIDE (a hand on the hip steers him toward the sideline and takes the edge off his first
//                  step; leave it on and it is a foul), CHEST UP (beat him to the spot and he bounces off you)
//   both:          SHOULDER RIDE (side by side on a drive, the stronger man moves the other off the line)
//   off the ball:  BOX OUT BATTLE (hips into him, he leans on your back, someone wins the spot; a quick one spins off),
//                  CUTTERS IN TRAFFIC (a defender's arm checks a cutter going by: a strong cutter swims through, a weak one
//                  gets rerouted)
'use strict';
// how much a body weighs in a contact (the same idea as the collision code: Strength, frame, height)
function cMass(q) { return (0.7 + nAtt(q, 'str') * 0.9) * (1 + ((q.b && q.b.build && q.b.build.body && q.b.build.body.w) || 0) * 0.15) * ((q.H || 1.95) / 1.95); }
// a point in a player's own frame: f ahead of him, s to his left (+) / right (-) (the right hand is on the -s side)
function cLocal(p, x, z) { const fx = Math.sin(p.face), fz = Math.cos(p.face), dx = x - p.x, dz = z - p.z; return { f: dx * fx + dz * fz, s: dx * fz - dz * fx }; }
const CT = { off: {}, barR: 1.35, hcR: 1.15, hcMax: 1.15, hcFoul: 1.7, rideR: 1.0, boxR: 0.98, chuckR: 0.95 };
function cW(p) { return p.cw || (p.cw = { bar: 0, hc: 0, ride: 0, rideS: 0, rip: 0, ripS: 1, dodge: 0, dodgeS: 1, box: 0, lean: 0, chuck: 0, chuckS: 1, swim: 0, swimS: 1, scrum: 0, seal: 0, sealS: 1, fore: 0, front: 0 }); }
function cTxt(p, key, txt, col, gap) { if (!p.user) return; const now = MT.time; p.ctxt = p.ctxt || {}; if (now - (p.ctxt[key] || -9) < (gap || 2.4)) return; p.ctxt[key] = now; floatTxt(p, txt, col); }

function contactStep(dt) {
  const M_ = MT, B = M_ && M_.B; if (!M_ || !B) return;
  const ex = r => 1 - Math.exp(-r * dt), live = M_.phase === 'live' && !M_.arcade;
  const tgt = new Map(); for (const p of M_.P) tgt.set(p, { bar: 0, hc: 0, ride: 0, rip: 0, dodge: 0, box: 0, lean: 0, chuck: 0, swim: 0, scrum: 0, seal: 0, fore: 0, front: 0 });
  if (M_.scrum && (B.state !== 'loose' || M_.phase !== 'live')) M_.scrum = null;
  if (live) {
    const h = B.state === 'held' ? B.holder : null;
    if (h && h.y < 0.1 && !h.post && !CT.off.hand) contactHandler(h, tgt.get(h), tgt, dt);
    for (const q of M_.P) { if (q.box && q.y < 0.1) contactBox(q, tgt, dt); }
    for (const c of M_.P) if (c !== h && c.team === M_.off && c.y < 0.1 && (c.st === 'free' || c.st === 'move')) contactCut(c, tgt, dt);
    if (h && h.team === M_.off && !CT.off.post) contactPost(h, tgt, dt);
    if (M_.scrum) for (const q of M_.scrum.who) tgt.get(q).scrum = 1;
  }
  for (const p of M_.P) { const t = tgt.get(p); if (p.chuckT > 0) t.chuck = 1; if (p.swimT > 0) t.swim = 1; if (p.ripT > 0) t.rip = 1; if (p.dodgeT > 0) t.dodge = 1; }      /* the one-shot moves run on their timers */
  for (const p of M_.P) { const w = cW(p), t = tgt.get(p); for (const k in t) { const up = t[k] > w[k]; w[k] = lerp(w[k], t[k], ex(up ? 16 : 6)); if (w[k] < 0.004) w[k] = 0; }
    if (p.ripT > 0) p.ripT -= dt; if (p.ripGo > 0) p.ripGo -= dt; if (p.hcSlow > 0) p.hcSlow -= dt; if (p.chuckT > 0) p.chuckT -= dt; if (p.swimT > 0) p.swimT -= dt; if (p.dodgeT > 0) p.dodgeT -= dt;
    if (p.hcOn && (!live || !p.hcOn.h || B.holder !== p.hcOn.h)) p.hcOn = null; }
}

// ---------- the man with the ball and the man on him ----------
function contactHandler(h, th, tgt, dt) {
  const M_ = MT, B = M_.B, w = cW(h), hv = Math.hypot(h.vx || 0, h.vz || 0);
  // the nearest man on him
  let d = null, dd = 1.9; for (const q of M_.P) { if (q.team === h.team || q.y > 0.3 || q.st === 'stagger') continue; const x = dist(q, h); if (x < dd) { dd = x; d = q; } }
  if (!d) return; const td = tgt.get(d), L = cLocal(h, d.x, d.z), ballS = cLocal(h, B.pos.x, B.pos.z).s, front = L.f > -0.25 * dd;
  // ARM BAR: he is in front of you or on your off side (the ball is on the far side) and close, or he is reaching
  if (h.live === 'drib' && (h.st === 'free' || h.st === 'move') && front && dd < CT.barR) {
    const offSide = Math.abs(L.s) < 0.35 || Math.sign(L.s || 1) !== Math.sign(ballS || -1), reach = d.st === 'steal' && d.t < 0.45;
    th.bar = reach ? 1 : clamp((CT.barR - dd) / 0.55, 0, 1) * (offSide ? 0.8 : 0.45); h.barBy = d;
    if (w.bar > 0.55 && dd < 0.9 && (d.st === 'free' || d.st === 'steal')) {      // the arm holds him off: a little room, by Strength
      const k = clamp(0.35 + (cMass(h) - cMass(d)) * 0.9, 0.1, 0.8) * w.bar, nx = (d.x - h.x) / (dd || 1), nz = (d.z - h.z) / (dd || 1); d.x += nx * k * 0.45 * dt; d.z += nz * k * 0.45 * dt; }
  }
  // the swipe seen coming: the ball pulled back and away (a dribble), or ripped through low (a held ball)
  if (d.st === 'steal' && d.t < 0.12 && dd < 1.6 && !d.cSeen) { d.cSeen = true;
    const sees = Math.random() < 0.3 + nAtt(h, 'handle') * 0.5 + (h.user ? 0.1 : 0) - (h.sprinting ? 0.15 : 0);
    if (((h.live === 'hold' && h.st === 'free') || h.st === 'fake' || (h.st === 'free' && MT.time - (h.catchT || -9) < 0.7)) && sees)      /* the ball in two hands: holding it, a shot fake, just caught */ { h.ripT = 0.4; h.ripS = L.s > 0 ? -1 : 1; h.ripBy = d; h.ripAt = M_.time; h.ripGo = 0.9; sfxM('whoosh'); cTxt(h, 'rip', 'RIP THROUGH', '#7de3ff', 1.2); }
    else if (h.live === 'drib' && sees) { h.dodgeT = 0.35; h.dodgeS = L.s > 0 ? -1 : 1; h.dodgeBy = d; h.dodgeAt = M_.time; }
  }
  if (d.st !== 'steal') d.cSeen = false;
  if (h.ripT > 0) cW(h).ripS = h.ripS; if (h.dodgeT > 0) cW(h).dodgeS = h.dodgeS;
  // HAND CHECK & RIDE: in front of him, close, him going somewhere
  const dv = Math.hypot(d.vx || 0, d.vz || 0), dLoc = cLocal(d, h.x, h.z), facing = dLoc.f > 0.35 * dd;
  const canHc = !CT.off.hc && (d.st === 'free') && facing && dd < CT.hcR && (hv > (d.hcOn ? 0.4 : 1.0) || d.bodyUp) && hv < 4.3 && h.live === 'drib' && !d.handsUp;
  if (canHc) {
    if (!d.hcOn) { const L_ = d.aiLvl === undefined ? 0.5 : d.aiLvl, want = d.user ? true : Math.random() < 2.6 * L_ * L_ * (0.4 + nAtt(d, 'perd')) * (d.chipVs === h ? 1.3 : 1) * dt;      /* a good defender gets a hand on; a weak one hardly ever does */ if (want && M_.time - (d.hcOff || -9) > 0.7) d.hcOn = { h, t: 0, side: dLoc.s > 0 ? 1 : -1, bad: !d.user && Math.random() < 0.12 * (1.2 - (d.aiLvl || 0.5)) }; }
  } else if (d.hcOn) { d.hcOn = null; d.hcOff = M_.time; }
  if (d.hcOn) { const H = d.hcOn; H.t += dt; H.side = dLoc.s > 0 ? 1 : -1;
    const hold = d.user ? (d.bodyUp ? 9 : CT.hcMax) : H.bad ? 2.4 : CT.hcMax;      /* yours comes off by itself unless you are leaning on him (LT) */
    if (H.t > hold) { d.hcOn = null; d.hcOff = M_.time; }
    else { td.hc = 1; const k = clamp(0.5 + (cMass(d) - cMass(h)) * 0.8 + nAtt(d, 'perd') * 0.3 - nAtt(h, 'handle') * 0.25, 0.15, 1) * (d.bodyUp ? 1.35 : 1) * (d.user ? 1 : 0.35 + 0.65 * (d.aiLvl === undefined ? 0.5 : d.aiLvl)) * (d.chipVs === h ? 1.1 : 1);
      h.hcSlow = 0.15; h.hcK = k;      // he is slowed a touch (see contactTop) and steered to the sideline, away from the rim
      if (hv > 0.6) { const ux = (h.vx || 0) / hv, uz = (h.vz || 0) / hv; let lx = -uz, lz = ux; if (lx * h.x + lz * (h.z - 1.2) < 0) { lx = -lx; lz = -lz; } const v = (0.15 + 0.32 * k) * dt; h.x += lx * v; h.z += lz * v; h.hcPush = (h.hcPush || 0) + v * Math.sign(lx * h.x + lz * (h.z - 1.2) || 1);      /* + = away from the middle */ }
      if (H.t > 0.45 && !H.said) { H.said = true; cWin(d, h, 'handcheck'); cTxt(d, 'hc', 'HAND CHECK', '#7de3ff', 3); cTxt(h, 'hcd', 'HE\'S RIDING YOU', '#ff8a1f', 4); }
      if (H.t > CT.hcFoul && Math.random() < 1.3 * dt) { d.hcOn = null; d.hcOff = M_.time; d.foulHow = 'kept a hand on his hip'; foul(d, h, 'hand check'); return; } } }
  // SHOULDER RIDE: side by side, both going the same way
  if (!CT.off.ride && hv > 2.4 && dv > 2.0 && (h.st === 'free') && (d.st === 'free') && Math.abs(L.f) < 0.6 && Math.abs(L.s) > 0.3 && Math.abs(L.s) < CT.rideR && ((h.vx * d.vx + h.vz * d.vz) / (hv * dv)) > 0.55) {
    const mh = cMass(h) * (1 + nAtt(h, 'handle') * 0.1), md = cMass(d) * (d.bodyUp ? 1.2 : 1), k = clamp((mh - md) / (mh + md) * 4, -1, 1), sd = Math.sign(L.s);
    th.ride = 1; td.ride = 1; cW(h).rideS = sd; cW(d).rideS = -Math.sign(dLoc.s || 1);
    const ux = h.vx / hv, uz = h.vz / hv, ax = d.x - h.x, az = d.z - h.z, al = ax * ux + az * uz, qx = ax - ux * al, qz = az - uz * al, ql = Math.hypot(qx, qz) || 1, px_ = qx / ql, pz_ = qz / ql, v = Math.abs(k) < 0.12 ? 0 : (0.25 + 0.5 * Math.abs(k)) * dt;      /* square to the run, toward the defender; even men just grind */
    if (v === 0) { }
    else if (k > 0) { d.x += px_ * v; d.z += pz_ * v; if (k > 0.25) { cTxt(h, 'ride', 'RODE HIM OFF', '#7de3ff', 3); cWin(h, d, 'ride'); } }
    else { h.x -= px_ * v; h.z -= pz_ * v; if (k < -0.25) { cTxt(h, 'rideL', 'SHOULDERED OFF YOUR LINE', '#ff8a1f', 3); cTxt(d, 'rideW', 'RODE HIM OFF', '#7de3ff', 3); cWin(d, h, 'ride'); } }
    for (const q of [h, d]) { q.vx *= 1 - 0.35 * dt; q.vz *= 1 - 0.35 * dt; }      /* the grind costs both a little speed */
  }
}

// a steal into an arm bar or a rip finds less (called from stealChance)
function contactStealMul(p, h) {
  const w = cW(h); let m = 1;
  if (h.barBy === p && w.bar > 0.2) m *= 1 - w.bar * clamp(0.24 + (cMass(h) - cMass(p)) * 0.4 + nAtt(h, 'handle') * 0.12, 0.14, 0.42);
  if (h.ripBy === p && MT.time - (h.ripAt || -9) < 0.5) m *= 0.4;
  if (h.dodgeBy === p && MT.time - (h.dodgeAt || -9) < 0.5) m *= 0.75;
  return m;
}
// what the defender's miss costs him, and what the handler gets
function contactStealMiss(p, h) {
  if (h.barBy === p && cW(h).bar > 0.4) { cTxt(h, 'bar', 'ARM BAR', '#7de3ff', 1.5); cTxt(p, 'barD', 'HELD OFF', '#ff8a1f', 2); cWin(h, p, 'armbar'); }
  if (h.ripBy === p && MT.time - (h.ripAt || -9) < 0.6) { p.slowT = (p.slowT || 0) + 0.22; cWin(h, p, 'rip', true); return 0.06; }      /* he reached at air: off balance, and a rip draws the odd arm */
  return 0;
}
// how hard the AI defender wants to swipe: a dribble out in front, low, on his side of the body is the one to go at
function contactExpose(h, p) {
  const B = MT.B, L = cLocal(h, B.pos.x, B.pos.z), pL = cLocal(h, p.x, p.z); let m = 1;
  if (h.live === 'drib') { if (L.f > 0.35) m *= 1.25; if (B.pos.y < 0.6) m *= 1.15; if (Math.sign(L.s) === Math.sign(pL.s) && pL.f > 0) m *= 1.3; else m *= 0.75; }
  if (cW(h).bar > 0.5 && h.barBy === p) m *= 0.7;
  return m;
}
// speed: a hand on the hip takes the edge off; a rip-through gets a first step
function contactTop(p) { let m = 1; if (p.hcSlow > 0) m *= 1 - 0.09 * (p.hcK || 0.5); if (p.ripGo > 0 && p.ripT <= 0) m *= 1.08; return m; }

// ---------- CHEST UP: the driver runs into a man who got there first (called from the collision code) ----------
// returns true if it handled the hit (the plain bump is skipped)
function contactChest(a, b, nx, nz, vn) {
  const M_ = MT, B = M_.B; if (M_.arcade || CT.off.chest) return false; const h = B.holder === a ? a : B.holder === b ? b : null; if (!h || h.st !== 'free' || h.y > 0.05) return false;
  const d = h === a ? b : a; if (d.team === h.team || (d.st !== 'free' && d.st !== 'steal')) return false;
  const hv = Math.hypot(h.vx, h.vz); if (hv < 2.0) return false; const ux = h.vx / hv, uz = h.vz / hv, dd = dist(h, d) || 1, ahead = ((d.x - h.x) * ux + (d.z - h.z) * uz) / dd;
  if (ahead < 0.72) return false;      /* square: he is in your path, not beside you */
  const dIn = (d.vx * -ux + d.vz * -uz); if (dIn > 1.6 || Math.hypot(d.vx, d.vz) > 2.4) return false;      /* he ran into you, or flew across: that is a plain collision */
  if (M_.time - (h.chestAt || -9) < 1.5) return false; h.chestAt = M_.time;      /* once: then he has to go around */
  const mh = cMass(h), md = cMass(d) * (d.bodyUp ? 1.25 : 1) * (d.st === 'steal' ? 0.85 : 1) * (d.chipVs === h ? 1.08 : 1), r = mh / md;
  sfxM('bump'); M_.shake = Math.max(M_.shake || 0, 0.08); M_.hitStop = Math.max(M_.hitStop || 0, 0.04); h.bumpAt = d.bumpAt = M_.time;
  const jo = (q, sg) => { const fx = Math.sin(q.face), fz = Math.cos(q.face), jx = ux * sg, jz = uz * sg; q.jolt = { tw: jx * fz - jz * fx, fb: jx * fx + jz * fz, pw: clamp(vn / 3.5, 0.5, 1.2), t: 0 }; };
  jo(h, -1); jo(d, 1);
  if (r < 1.35) {      // walled off: he bounces back a step and has to start again; the defender gives a little ground
    const sl = ((d.x - h.x) * -uz + (d.z - h.z) * ux) > 0 ? -1 : 1, keep = clamp(0.2 + (r - 1) * 0.6, 0.05, 0.35);      /* off his shoulder, to the side he is not on */
    h.vx = ux * hv * keep - uz * sl * hv * 0.32; h.vz = uz * hv * keep + ux * sl * hv * 0.32; h.slowT = Math.max(h.slowT || 0, clamp(0.3 / r, 0.22, 0.42)); h.stumble = { t: 0.36, s: sl };
    d.x += ux * 0.12; d.z += uz * 0.12; d.vx = ux * 0.8; d.vz = uz * 0.8; d.slowT = Math.max(d.slowT || 0, 0.12);
    cTxt(d, 'chest', 'CHESTED HIM UP', '#7de3ff', 1.5); cTxt(h, 'wall', 'WALLED OFF', '#ff8a1f', 1.5); addBrav(d, 0.04); if (typeof rkAdd === 'function') rkAdd(d.team, 3); cWin(d, h, 'chest', true);
    if (vn > 3.4 && Math.random() < 0.14 * (1.1 - nAtt(h, 'handle'))) { B.state = 'loose'; B.holder = null; B.pos.set(h.x + ux * 0.4, 0.8, h.z + uz * 0.4); B.vel.set(ux * 1.5 + rnd(-1, 1), 2.2, uz * 1.5 + rnd(-1, 1)); B.t = 0; B.rebound = false; B.lastTeam = h.team; floatTxt(h, 'LOST IT ON THE HIT', '#ff8a1f'); }
  } else {      // he is bigger: he runs through it, the defender is knocked back a step
    h.vx *= 0.62; h.vz *= 0.62; h.slowT = Math.max(h.slowT || 0, 0.18);
    d.st = 'stagger'; d.t = 0; d.stg = { dur: 0.5, fall: false, side: Math.random() < 0.5 ? 1 : -1, dir: [ux, uz], push: clamp(0.8 + (r - 1) * 2, 0.8, 1.8) };
    cTxt(h, 'bull', 'BULLDOZED HIM', '#7de3ff', 1.5); cTxt(d, 'bullD', 'RAN THROUGH YOU', '#ff8a1f', 1.5); addBrav(h, 0.05); cWin(h, d, 'bull', true);
  }
  return true;
}

// ---------- BOX OUT BATTLE ----------
function contactBox(q, tgt, dt) {
  const M_ = MT; let o = null, od = CT.boxR; for (const x of M_.P) { if (x.team === q.team || x.y > 0.3 || x.st === 'stagger') continue; const L = cLocal(q, x.x, x.z), d = Math.hypot(L.f, L.s); if (L.f < 0.15 && d < od) { od = d; o = x; } }      /* behind him (he faces the rim, back into his man) */
  if (!o) return; tgt.get(q).box = 1; tgt.get(o).lean = 1;
  const k = (cMass(q) * 1.18 + nAtt(q, 'reb') * 0.25) - (cMass(o) + nAtt(o, 'reb') * 0.25) + Math.sin(M_.time * 5.3 + q.i) * 0.12, nx = (o.x - q.x) / (od || 1), nz = (o.z - q.z) / (od || 1), v = clamp(Math.abs(k) * 1.6, 0.15, 0.7) * dt;
  if (k > 0) { o.x += nx * v; o.z += nz * v; if (k > 0.15) { cTxt(q, 'boxW', 'HOLDING HIM OFF', '#7de3ff', 3.5); if (o.boxT > 0.7) cWin(q, o, 'box'); } }      /* he is moved off the spot, away from the rim */
  else { q.x -= nx * v * 0.9; q.z -= nz * v * 0.9; cTxt(q, 'boxL', 'HE\'S MOVING YOU', '#ff8a1f', 3.5); if (o.boxT > 0.7) cWin(o, q, 'box'); }      /* the boxer is driven under */
  o.boxT = (o.boxT || 0) + dt;
  if (!CT.off.spin && !o.user && o.st === 'free' && o.boxT > 0.6 && k > 0 && Math.random() < (0.25 + nAtt(o, 'iq') * 0.6) * dt * 1.2) {      // the counter: spin off him to the side
    o.boxT = -1.2; const sg = cLocal(q, o.x, o.z).s >= 0 ? 1 : -1, fx = Math.sin(q.face), fz = Math.cos(q.face), rx = fz * sg, rz = -fx * sg;
    o.x += rx * 0.45 + fx * 0.35; o.z += rz * 0.45 + fz * 0.35; o.face = q.face; o.vx = fx * 1.5; o.vz = fz * 1.5; tgt.get(o).swim = 1; o.swimT = 0.35; cW(o).swimS = sg; sfxM('whoosh'); if (q.user) floatTxt(o, 'SPUN OFF', '#ff8a1f'); cWin(o, q, 'spin', true); }
}

// ---------- CUTTERS IN TRAFFIC ----------
function contactCut(c, tgt, dt) {
  const M_ = MT, cv = Math.hypot(c.vx || 0, c.vz || 0); if (cv < 3 || (c.chuckAt && M_.time - c.chuckAt < 1.3)) { if (c.swimT > 0) tgt.get(c).swim = 1; return; }
  let o = null, od = CT.chuckR; for (const x of M_.P) { if (x.team === c.team || x.y > 0.3 || x.st !== 'free' || x === M_.B.holder || x.box || x.screen || M_.time - (x.chuckBy || -9) < 1.8) continue; const d = dist(x, c); if (d < od) { od = d; o = x; } }
  if (!o) return; const ux = c.vx / cv, uz = c.vz / cv, along = ((o.x - c.x) * ux + (o.z - c.z) * uz); if (along < 0.1) return;      /* only a man still in front of him gets an arm on him */
  c.chuckAt = M_.time; o.chuckBy = M_.time; o.chuckT = 0.4; const oL = cLocal(o, c.x, c.z); cW(o).chuckS = oL.s > 0 ? 1 : -1; tgt.get(o).chuck = 1;
  const r = (cMass(c) + nAtt(c, 'speed') * 0.2) / ((cMass(o) + nAtt(o, 'perd') * 0.2) * (o.chipVs === c ? 1.1 : 1));
  if (r > 1.08) { c.swimT = 0.35; cW(c).swimS = cLocal(c, o.x, o.z).s > 0 ? 1 : -1; tgt.get(c).swim = 1; c.slowT = Math.max(c.slowT || 0, 0.08); cTxt(c, 'swim', 'FOUGHT THROUGH', '#7de3ff', 3); cWin(c, o, 'swim'); }
  else { const sd = cLocal(c, o.x, o.z).s > 0 ? 1 : -1, ang = sd * clamp(0.22 + (1 - r) * 0.8, 0.18, 0.5), cs = Math.cos(ang), sn = Math.sin(ang), vx = c.vx, vz = c.vz;      /* turned away from him */
    c.vx = (vx * cs - vz * sn) * 0.78; c.vz = (vx * sn + vz * cs) * 0.78; c.slowT = Math.max(c.slowT || 0, clamp(0.18 / r, 0.15, 0.35)); c.stumble = { t: 0.3, s: sd }; sfxM('scuff'); cTxt(c, 'cutL', 'HELD UP ON THE CUT', '#ff8a1f', 3); cTxt(o, 'cutW', 'REROUTED HIM', '#7de3ff', 3); cWin(o, c, 'reroute'); }
}

// ---------- what it looks like (called from animPlayer, after the other layers) ----------
function contactLayer(p, P) {
  const w = p.cw; if (!w) return; const set = (k, x, y, z, a) => { const v = P[k] || [0, 0, 0]; P[k] = [lerp(v[0], x, a), lerp(v[1], y, a), lerp(v[2], z, a)]; }, add = (k, i, v) => { const a = P[k] || [0, 0, 0], b = [a[0], a[1], a[2]]; b[i] += v; P[k] = b; };
  const hand = (p.drib && p.drib.hand) || p.hand || 'R', off = hand === 'R' ? 'L' : 'R', out = s => s === 'R' ? -1 : 1;
  if (w.bar > 0.01) { const a = w.bar; set('sh' + off, -1.2, 0, out(off) * 0.22, a); set('el' + off, -1.45, 0, 0, a); set('wr' + off, 0.15, 0, 0, a); add('chest', 1, (off === 'R' ? 0.12 : -0.12) * a); add('spine', 2, (off === 'R' ? 0.05 : -0.05) * a); }      /* the forearm up and across, the off shoulder turned into him */
  if (w.dodge > 0.01) { const a = w.dodge, s = w.dodgeS; add('chest', 1, 0.28 * s * a); add('spine', 1, 0.12 * s * a); add('sh' + hand, 0, 0.35 * a); add('neck', 1, -0.2 * s * a); }      /* the ball pulled back and away from the swipe */
  if (w.rip > 0.01) { const a = w.rip, u = clamp(1 - (p.ripT || 0) / 0.4, 0, 1), s = w.ripS, sw = Math.sin(u * Math.PI), x = lerp(-0.4, 0.15, u);      /* both hands sweep the ball low across the knees to the far hip */
    add('spine', 0, 0.28 * sw * a); add('chest', 1, s * lerp(-0.35, 0.45, u) * a); add('knR', 0, 0.25 * sw * a); add('knL', 0, 0.25 * sw * a); P.y = (P.y || 0) - 0.07 * sw * a;
    set('shR', x - 0.2, 0, -0.1 + s * 0.25 * (u - 0.5), a); set('shL', x - 0.25, 0, 0.1 + s * 0.25 * (u - 0.5), a); set('elR', -0.9, 0, 0, a); set('elL', -0.9, 0, 0, a); }
  if (w.hc > 0.01 && p.hcOn) { const a = w.hc, s = p.hcOn.side, arm = s > 0 ? 'L' : 'R', o2 = arm === 'R' ? 'L' : 'R';      /* the near hand flat on his hip, the other up at the ball */
    set('sh' + arm, -0.85, 0, -out(arm) * 0.12, a); set('el' + arm, -0.3, 0, 0, a); set('wr' + arm, 0.45, 0, 0, a); set('sh' + o2, -1.05, 0, out(o2) * 0.35, a * 0.7); set('el' + o2, -0.6, 0, 0, a * 0.7); add('spine', 0, 0.08 * a); }
  if (w.ride > 0.01) { const a = w.ride, s = w.rideS || 1, near = s > 0 ? 'L' : 'R'; add('spine', 2, -0.14 * s * a); add('chest', 2, -0.08 * s * a); add('sh' + near, 2, -out(near) * 0.18 * a); add('el' + near, 0, -0.35 * a); }      /* leaning into him, the near shoulder down and in */
  if (w.box > 0.01) { const a = w.box; add('spine', 0, 0.06 * a); P.y = (P.y || 0) - 0.03 * a; add('hips', 0, -0.06 * a); }      /* the existing box-out pose, sat deeper into him */
  if (w.lean > 0.01) { const a = w.lean; add('spine', 0, 0.3 * a); add('chest', 0, 0.1 * a); add('neck', 0, -0.3 * a); set('shR', -1.25, 0, 0.12, a); set('shL', -1.25, 0, -0.12, a); set('elR', -0.7, 0, 0, a); set('elL', -0.7, 0, 0, a); set('wrR', -0.4, 0, 0, a); set('wrL', -0.4, 0, 0, a); add('hpR', 0, -0.15 * a); add('hpL', 0, -0.15 * a); add('knR', 0, 0.2 * a); add('knL', 0, 0.2 * a); }      /* leaning on his back, both hands on him */
  if (w.chuck > 0.01) { const a = w.chuck * clamp((p.chuckT || 0) / 0.4, 0, 1) * 1.6, arm = (w.chuckS || 1) > 0 ? 'L' : 'R'; set('sh' + arm, -1.05, 0, -out(arm) * 0.1, Math.min(1, a)); set('el' + arm, -0.25, 0, 0, Math.min(1, a)); add('chest', 1, (arm === 'L' ? 0.15 : -0.15) * Math.min(1, a)); }      /* an arm out into his chest as he goes by */
  if (w.swim > 0.01) { const a = w.swim * clamp((p.swimT || 0) / 0.35, 0, 1) * 1.4, arm = (w.swimS || 1) > 0 ? 'L' : 'R', u = 1 - clamp((p.swimT || 0) / 0.35, 0, 1); set('sh' + arm, lerp(-1.4, -2.6, u), 0, -out(arm) * lerp(0.1, -0.2, u), Math.min(1, a)); set('el' + arm, -0.5, 0, 0, Math.min(1, a)); add('chest', 1, (arm === 'L' ? -0.2 : 0.2) * Math.min(1, a)); }      /* the swim: the near arm comes over the top of his */
  if (w.scrum > 0.01) { const a = w.scrum, t = MT.time * 17 + p.i, tg = Math.sin(t);      /* down on it, both hands on the ball, yanking */
    add('spine', 0, 0.62 * a); add('neck', 0, -0.5 * a); add('hpR', 0, -0.55 * a); add('hpL', 0, -0.55 * a); add('knR', 0, 0.85 * a); add('knL', 0, 0.85 * a); P.y = (P.y || 0) - 0.27 * a;
    set('shR', -1.2 + 0.15 * tg, 0, 0.18, a); set('shL', -1.2 - 0.15 * tg, 0, -0.18, a); set('elR', -0.55, 0, 0, a); set('elL', -0.55, 0, 0, a); add('chest', 1, 0.22 * tg * a); add('spine', 2, 0.06 * tg * a); }
  if (w.seal > 0.01) { const a = w.seal, s = w.sealS || 1, up = s > 0 ? 'L' : 'R', bk = up === 'L' ? 'R' : 'L';      /* sealed: low and wide, his back into the man, the hand toward the ball up for it, the other barred back */
    P.y = (P.y || 0) - 0.08 * a; add('knR', 0, 0.32 * a); add('knL', 0, 0.32 * a); add('hpR', 2, -0.12 * a); add('hpL', 2, 0.12 * a); add('hpR', 0, -0.25 * a); add('hpL', 0, -0.25 * a); add('spine', 0, 0.12 * a);
    set('sh' + up, -2.3, 0, out(up) * 0.2, a); set('el' + up, -0.45, 0, 0, a); set('wr' + up, -0.3, 0, 0, a); set('sh' + bk, 0.5, 0, out(bk) * 0.55, a); set('el' + bk, -1.3, 0, 0, a); }
  if (w.fore > 0.01) { const a = w.fore;      /* behind the post: a forearm in his back, the other hand up at the entry */
    add('knR', 0, 0.22 * a); add('knL', 0, 0.22 * a); P.y = (P.y || 0) - 0.05 * a; add('spine', 0, 0.12 * a); set('shR', -1.05, 0, -0.08, a); set('elR', -1.6, 0, 0, a); set('wrR', 0.2, 0, 0, a); set('shL', -2.35, 0, 0.2, a); set('elL', -0.35, 0, 0, a); }
  if (w.front > 0.01) { const a = w.front;      /* fronting: facing the ball, a hand back feeling for him, the other up in the lane */
    add('knR', 0, 0.25 * a); add('knL', 0, 0.25 * a); P.y = (P.y || 0) - 0.06 * a; set('shR', 0.75, 0, -0.25, a); set('elR', -0.3, 0, 0, a); set('shL', -2.0, 0, 0.35, a); set('elL', -0.3, 0, 0, a); }
  if (w.bar + w.rip + w.hc + w.ride + w.lean + w.chuck + w.swim + w.dodge + w.scrum + w.seal + w.fore + w.front > 0.05) P.rate = Math.max(P.rate || 16, 22);
}

// ================= 0.45: the post before the catch, loose-ball scrums, and who remembers it =================
// who won it: counted in the game and in THE BOOK; a loud one opens the TALK window; win enough and the other side gets chippy
const CHIP_LINES = ['OH, YOU WANNA PLAY PHYSICAL?', 'KEEP PUSHING', 'WE CAN DO THAT', 'IT\'S LIKE THAT?', 'SAME ENERGY THE WHOLE GAME'];
function cWin(w, l, kind, big) {
  const M_ = MT; if (!w || !l || !M_ || M_.practice || M_.drill) return; w.cwin = w.cwin || {}; const key = kind + l.i; if (M_.time - (w.cwin[key] || -9) < 3) return; w.cwin[key] = M_.time;
  w.physW = (w.physW || 0) + 1; l.physL = (l.physL || 0) + 1; w.stats.physW = (w.stats.physW || 0) + 1; l.stats.physL = (l.stats.physL || 0) + 1;
  if (typeof bookContact === 'function') { bookContact(w, kind, true); bookContact(l, kind, false); }
  if (big && typeof bigPlay === 'function') bigPlay(w, 'phys');
  if (w.chipVs === l && !w.user && Math.random() < 0.35 && typeof persBub === 'function') persBub(w, pick(TALK_LINES.phys));      /* they let you know */
  if (w.physW >= 24 && w.physW > (w.physL || 0) * 1.7 && !w.chipped && !M_.arcade) { w.chipped = true; for (const q of M_.P) if (q.team !== w.team && !q.chipVs) q.chipVs = w;
    const t = M_.P.find(q => q.team !== w.team && !q.user); if (t && typeof persBub === 'function') persBub(t, pick(CHIP_LINES)); if (w.user) floatTxt(w, 'THEY\'RE GETTING CHIPPY', '#ff6a5a'); }
}

// ---------- POST FIGHTS: before the entry pass ----------
// a teammate on the block with a man on him while the ball is out on the floor. The defender plays behind (a forearm in
// his back), three-quarter, or fronts him (and has to fight round him to get there: the swim); the post man seals him on his
// back, and the stronger one wins the ground. A man who is big and good down low gets fronted more.
function contactPost(h, tgt, dt) {
  const M_ = MT; if (dHoop(h) < 2.6) return;
  for (const c of M_.P) { if (c.team !== h.team || c === h || c.y > 0.1 || c.st !== 'free') continue; const dh = dHoop(c); if (dh > 3.6 || dh < 0.7 || Math.hypot(c.vx || 0, c.vz || 0) > 2.4) continue;
    let o = null, od = 1.3; for (const q of M_.P) { if (q.team === c.team || q.y > 0.3 || q.st !== 'free' || q === M_.B.holder) continue; const x = dist(q, c); if (x < od) { od = x; o = q; } } if (!o) continue;
    const tc = tgt.get(c), to = tgt.get(o);
    if (!o.user && (!o.pf || o.pf.c !== c || M_.time - o.pf.at > 3.5)) { const want = clamp(0.12 + (att(c, 'str') + att(c, 'close') - 125) / 90 + ((o.aiLvl === undefined ? 0.5 : o.aiLvl) - 0.5) * 0.4 + (o.chipVs === c ? 0.1 : 0), 0.05, 0.65), r = Math.random(); o.pf = { c, at: M_.time, mode: r < want ? 'front' : r < want + 0.3 ? 'side' : 'behind', tryAt: M_.time + 0.6, swum: false }; }
    const bx = h.x - c.x, bz = h.z - c.z, bl = Math.hypot(bx, bz) || 1, ux = bx / bl, uz = bz / bl, rl = Math.hypot(c.x, c.z) || 1, vx = -c.x / rl, vz = -c.z / rl;
    const ox = o.x - c.x, oz = o.z - c.z, oo = Math.hypot(ox, oz) || 1, toBall = (ox * ux + oz * uz) / oo, toRim = (ox * vx + oz * vz) / oo, fronting = toBall > 0.55, behind = toRim > 0.45 && !fronting;
    if (!o.user && o.pf) { const mode = o.pf.mode;
      if (mode !== 'front' || fronting || o.pf.swum) { let tx, tz; if (mode === 'front') { tx = c.x + ux * 0.62; tz = c.z + uz * 0.62; o.face = Math.atan2(ux, uz); } else if (mode === 'side') { const sx = ux + vx, sz = uz + vz, sl = Math.hypot(sx, sz) || 1; tx = c.x + sx / sl * 0.62; tz = c.z + sz / sl * 0.62; } else { tx = c.x + vx * 0.62; tz = c.z + vz * 0.62; }
        const a = clamp(3 * dt, 0, 1) * 0.7; o.x += (tx - o.x) * a; o.z += (tz - o.z) * a; }
      else if (M_.time > o.pf.tryAt) { o.pf.tryAt = M_.time + 1.1;      // round him to the front: the swim, or he seals you on his back
        const ch = clamp(0.35 + (cMass(o) - cMass(c)) * 0.8 + nAtt(o, 'perd') * 0.2 - nAtt(c, 'iq') * 0.15, 0.08, 0.85);
        if (Math.random() < ch) { o.pf.swum = true; o.x = c.x + ux * 0.62; o.z = c.z + uz * 0.62; o.face = Math.atan2(ux, uz); o.swimT = 0.35; cW(o).swimS = cLocal(o, c.x, c.z).s > 0 ? 1 : -1; sfxM('whoosh'); cTxt(c, 'fronted', 'FRONTED', '#ff8a1f', 3); cTxt(o, 'frontW', 'GOT IN FRONT', '#7de3ff', 3); cWin(o, c, 'front'); }
        else { o.pf.mode = 'behind'; cTxt(c, 'seal', 'SEALED HIM', '#7de3ff', 3); cTxt(o, 'sealL', 'SEALED OFF', '#ff8a1f', 3); cWin(c, o, 'seal'); } } }
    if (od < 1.05) {
      if (fronting) to.front = 1; else { tc.seal = 1; to.fore = behind ? 1 : 0.6; cW(c).sealS = cLocal(c, h.x, h.z).s >= 0 ? 1 : -1; }
      if (behind) { const k = (cMass(c) - cMass(o)) * 1.2 + Math.sin(M_.time * 4.1 + c.i) * 0.1, v = clamp(Math.abs(k) * 0.9, 0, 0.4) * dt;      /* backing in for deep position */
        if (k > 0.08) { o.x += vx * v; o.z += vz * v; c.x += vx * v * 0.8; c.z += vz * v * 0.8; } else if (k < -0.08) { c.x -= vx * v; c.z -= vz * v; } }
    }
  }
}

// ---------- LOOSE-BALL SCRUMS ----------
// both sides get to a loose ball on the floor at about the same time: they go down on it and wrestle. Strength and nose for
// the ball (and a dive) decide it: one comes up with it, or it is tied up and the arrow decides. More can pile in.
function contactScrumStart(tb) {
  const M_ = MT, B = M_.B; if (M_.arcade || M_.practice || M_.phase !== 'live' || M_.scrum || CT.off.scrum || B.pos.y > 1.3 || (tb[0] <= -9 && tb[1] <= -9) || M_.time - (M_.scrumAt || -99) < 5) return false;
  const who = M_.P.filter(q => (q.st === 'free' || q.st === 'jump') && q.y < 0.3 && Math.hypot(q.x - B.pos.x, q.z - B.pos.z) < 1.25);
  if (!who.some(q => q.team === 0) || !who.some(q => q.team === 1)) return false;
  if (tb[0] > -9 && tb[1] > -9 ? Math.abs(tb[0] - tb[1]) > 0.45 : Math.random() > 0.55) return false;      /* one there first with the other arriving: often he just gets it */
  M_.scrum = { t: 0, dur: 0.6 + Math.random() * 0.5, who, x: B.pos.x, z: B.pos.z }; M_.scrumAt = M_.time; sfxM('bump'); sfxM('scuff');
  for (const q of who) cTxt(q, 'scrum', 'SCRUM', '#ffc531', 2); if (typeof crowdReact === 'function') crowdReact('steal', who[0].team); return true;
}
function contactScrumStep(dt) {
  const M_ = MT, B = M_.B, S_ = M_.scrum; S_.t += dt;
  for (const q of M_.P) if (S_.who.length < 4 && !S_.who.includes(q) && q.st === 'free' && q.y < 0.3 && Math.hypot(q.x - S_.x, q.z - S_.z) < 1.0) { S_.who.push(q); sfxM('scuff'); }      /* piling in */
  for (const q of S_.who) { let a = Math.atan2(q.x - S_.x, q.z - S_.z); if (!isFinite(a)) a = q.i; q.x = lerp(q.x, S_.x + Math.sin(a) * 0.5, 0.3); q.z = lerp(q.z, S_.z + Math.cos(a) * 0.5, 0.3); q.vx = q.vz = 0; q.face = Math.atan2(S_.x - q.x, S_.z - q.z); q.slowT = Math.max(q.slowT || 0, 0.15); }
  const tug = Math.sin(S_.t * 17) * 0.06; B.vel.set(0, 0, 0); B.pos.set(S_.x + tug, 0.4 + Math.abs(Math.sin(S_.t * 9)) * 0.05, S_.z - tug); B.spin += dt * 3;
  if (S_.t < S_.dur) return;
  M_.scrum = null; const sc = q => nAtt(q, 'str') * 0.55 + nAtt(q, 'reb') * 0.25 + (q.diveT > 0 ? 0.25 : 0) + (q.chipVs ? 0.04 : 0) + Math.random() * 0.5;
  let best = null, bs = -9; const tb = [-9, -9]; for (const q of S_.who) { if (q.st !== 'free' && q.st !== 'jump') continue; const s = sc(q); if (s > tb[q.team]) tb[q.team] = s; if (s > bs) { bs = s; best = q; } }
  if (!best) return;
  if (tb[0] > -9 && tb[1] > -9 && Math.abs(tb[0] - tb[1]) < 0.12) { contactTie(best.team); return; }
  const loser = S_.who.find(q => q.team !== best.team);
  best.grab = { t: 0, dur: 0.3, fx: B.pos.x, fy: B.pos.y, fz: B.pos.z, h: B.pos.y - best.y, side: 0 };
  if (B.rebound) { best.stats.reb++; best.rebT = 0.9; }
  give(best); changePoss(best.team); B.rebound = false; B.assist = null; if (best.ai) { best.ai.hold = 0; best.ai.tick = 0.3; }
  best.stats.scrum = (best.stats.scrum || 0) + 1; floatTxt(best, 'CAME UP WITH IT', '#3dffa0'); sfxM('steal'); addBrav(best, 0.08); if (loser) cWin(best, loser, 'scrum', true); if (typeof crowdReact === 'function') crowdReact('steal', best.team);
}
function contactTie(hint) {
  const M_ = MT; M_.tieAt = M_.time; if (M_.arrow === undefined) M_.arrow = 1 - hint; const tm = M_.arrow; M_.arrow = 1 - tm;
  sfxM('whistle'); call('TIE UP', 'Arrow: ' + (tm === M_.me.team ? 'your ball' : 'their ball'), '#fff', 1.3); deadBall(tm);
}

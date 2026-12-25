// ---------------------------------------------------------------- how she holds the laser
// 16g decides what the laser does; this is what her body does about it. It's strapped to her forearm, so there's no grip and no stock: the arm is the gun,
// and what changes is where she puts the elbow.
//   a tap            from the hip: elbow tucked back, forearm level, the other arm thrown out behind her. Again straight away and the elbow comes up and across
//   held             the arm goes out to the shoulder, the right hand takes the wrist from underneath, her cheek comes down to it, and she sinks as it draws
//   a full shot      she's braced for a kick and there isn't one (she says so, the first time). All that weight has to go somewhere: she tips after it
//   lit              feet apart, low, her trunk going where the beam's going a moment before it does. As it heats she turns her face away from it
//   somebody on her  the elbow comes back, the glass goes into his chest, and the other hand has him by the collar
//   behind her       a tap doesn't wait for her to turn round: down past her hip and back, looking over that shoulder
//   out of a roll    off one knee, and she stays there until she moves. Out of a leap back, leaning away with her weight on the back foot
//   too hot          she gets it away from herself and shakes it, then fans it
//   done with        the heel of her hand shuts it
// Arms are aimed, not angled: aimArm gives the elbow a direction and the forearm another, in the frame of what she's pointing at, so the forearm really does lie along the shot.
const LHOLD = { near: 1.7, behind: 1.9, vent: 1.9, stow: .8, ready: .85 }; window.LHOLD = LHOLD;
const LH = LAMP.an = { on: 0, w: 0, up: 0, rw: 0, acr: 0, jam: 0, bk: 0, walk: 0, knee: 0, hop: 0, lit: 0, set: 0, tip: 0, sw: 0, low: 0, vent: 9, stow: 9, side: 1, e: new THREE.Vector3(0, -1, 0), f: new THREE.Vector3(0, 0, 1) };
// where the elbow goes: [toward him, up, to her left]
const LELB = { up: [.95, -.12, .1], hip: [-.42, -.86, .3], acr: [.42, -.2, .82], bk: [.74, -.6, .3], jam: [-.6, -.74, .26], lit: [.9, -.3, .16], low: [.1, -.97, .2] };
const _lg0 = new THREE.Vector3(), _lg1 = new THREE.Vector3(), _lg2 = new THREE.Vector3(), _lgd = new THREE.Vector3(), _lgu = new THREE.Vector3(), _lgl = new THREE.Vector3(), _lgx = new THREE.Vector3(), _lgy = new THREE.Vector3(), _lgz = new THREE.Vector3(), _lgm = new THREE.Matrix4(), _lga = new THREE.Quaternion(), _lgb = new THREE.Quaternion();
// the upper arm along E, the forearm along F, both in the world; w how far from wherever the pose had them
function aimArm(h, side, E, F, w) { const A = h.parts[side + 'Arm'], O = h.parts[side + 'Fore']; const dot = clamp(E.dot(F), -.98, .9999); _lgy.copy(E).negate(); _lgz.copy(F).addScaledVector(E, -dot); if (_lgz.lengthSq() < 1e-5) _lgz.set(0, 1, 0).addScaledVector(E, -E.y); _lgz.normalize(); _lgx.crossVectors(_lgy, _lgz);
  _lgm.makeBasis(_lgx, _lgy, _lgz); _lga.setFromRotationMatrix(_lgm); A.parent.updateWorldMatrix(true, false); A.parent.getWorldQuaternion(_lgb).invert(); A.quaternion.slerp(_lga.premultiply(_lgb), w); O.quaternion.slerp(_lgb.setFromAxisAngle(_lg2.set(1, 0, 0), -Math.acos(dot)), w); A.updateWorldMatrix(false, true); }
// is there nothing low in the way from about hip height? Behind cover she has to come up over it
function lasClear(p, y) { const T = LAMP.pt; _lg0.set(p.x, y, p.z); _lg1.subVectors(T, _lg0); const d = _lg1.length(); if (d < .6) return true; _lg1.divideScalar(d); return lampRun(_lg0, _lg1, d - .3) > d - .75; }
// once a frame, before she's posed: how much of each of those she's doing
function lasTick(p, dt, zero) { const L = LAMP, A = LH, on = L.on(), sh = p.state === 'lampshot', act = on || sh, to = zero ? 0 : Math.atan2(L.pt.x - p.x, L.pt.z - p.z), d = L.t && !L.t.hit && !zero ? Math.hypot(L.t.x - p.x, L.t.z - p.z) : 9, m = p.wishM || 0;
  if (on && !A.on) { const again = G.t - L.at < 1.3 && A.kind !== 'up' && A.kind !== 'bk'; A.on = 1; A.used = 1; A.stow = A.vent = 9; A.n0 = L.n || 0; A.yaw = p.lastYaw ?? p.yaw; const rel = angDiff(A.yaw, to), since = G.t - (p.wasT ?? -9), low = !zero && !lasClear(p, .95);
    A.kind = low ? 'up' : !zero && L.t && Math.abs(rel) > LHOLD.behind ? 'bk' : again && A.kind === 'hip' ? 'acr' : 'hip'; A.side = rel < 0 ? -1 : 1; A.kn = !zero && !low && p.was === 'roll' && since < .35 && m < .3; A.hp = !zero && p.was === 'hop' && since < .35; if (A.kn) A.kind = 'up'; A.at0 = 0; }
  if (!act) A.on = 0; if (act) A.at0 = (A.at0 || 0) + dt;
  const jam = act && !zero && d < LHOLD.near * (L.t && L.t.T && L.t.T.scale || 1), up = on ? clamp((p.st - .13) / .17, 0, 1) : A.upF || 0; if (on) A.upF = A.kind === 'up' ? 1 : up; const go = (k, v, r) => { A[k] = damp(A[k], v, r, dt); if (Math.abs(A[k] - v) < .002) A[k] = v; };
  const U = A.kind === 'up' ? 1 : hsm(0, 1, act ? A.upF : 0); if (A.kn && (m > .3 || !act || L.t && A.at0 > .2 && !lasClear(p, 1))) A.kn = false;
  go('w', act ? 1 : 0, act ? 46 : 9); go('up', act ? U : A.up, 40); go('acr', A.kind === 'acr' && act ? 1 - U : 0, act ? 40 : 9); go('bk', A.kind === 'bk' && act ? 1 - U : 0, act ? 60 : 9); go('jam', jam ? 1 : 0, 20); go('knee', A.kn ? 1 : 0, A.kn ? 40 : 9); go('walk', act && !zero && !A.kn && p.speed > .35 ? 1 : 0, 13); go('hop', A.hp && act ? 1 : 0, A.hp && act ? 30 : 7); go('lit', L.lit ? 1 : 0, L.lit ? 14 : 8);
  go('set', on && !L.lit ? hsm(0, 1, clamp((L.draw || 0) / LAMPT.ready, 0, 1)) * U : 0, on ? 12 : 7); go('rw', act && (U > .35 || jam) ? 1 : 0, act ? 26 : 12);
  // the shot, once: what her weight does about it
  if ((L.n || 0) !== A.n) { if (A.n !== undefined && L.at === G.t) { A.jab = 1; if (L.full) { A.tip = 1; A.big = (A.big || 0) + 1; } } A.n = L.n || 0; } A.jab = Math.max(0, (A.jab || 0) - dt * 6); A.tip = Math.max(0, A.tip - dt * 2.1);
  { const y = act && !zero ? to : A.y0 ?? 0, v = act && A.y0 !== undefined && dt > 0 ? clamp(angDiff(A.y0, y) / dt, -3, 3) : 0; A.y0 = act ? y : undefined; go('sw', v, 7); }
  // afterwards: held low and ready for a moment, then put away; or it's too hot to have near her
  const calm = !act && !ACTIONS[p.state] && (p.state === 'idle' || p.state === 'run') && !zero; go('low', calm && G.t - L.at < LHOLD.ready && !L.hot ? 1 : 0, L.hot ? 24 : 11);
  if (L.hot && !A.hot) { A.vent = 0; A.used = 0; } A.hot = L.hot; if (A.vent < LHOLD.vent) { if (calm) A.vent += dt * (A.fight && A.vent > .72 ? 9 : 1); /* no time to fan it with somebody there */ else if (!act) A.vent = 9; } if (A.vent < 9 && A.vent >= LHOLD.vent) A.vent = 9;
  if (calm && A.used && !L.hot && G.t - L.at > LHOLD.ready - .1) { A.used = 0; if (!A.fight && p.speed < 3.6) A.stow = 0; } if (A.stow < 9) { if (!calm || A.fight) A.stow = 9; else { A.stow += dt; if (!A.shut && A.stow > LHOLD.stow * .52) { A.shut = 1; lampSfx('lp-unfold', .5, () => tone(420, .05, 'square', .02), .8); } if (A.stow >= LHOLD.stow) A.stow = 9; } } else A.shut = 0; }
// how far out the barrel wants to be (16g lampCool): short when somebody's right on the end of it, out while she's carrying it low, shut when her hand shuts it
const lasOut = () => { const A = LH; if (A.vent < 9) return .8; if (A.stow < 9) return A.stow < LHOLD.stow * .42 ? 1 : 0; return A.jam > .5 && (LAMP.on() || player.state === 'lampshot') ? .4 : A.low > .1 || LAMP.on() || player.state === 'lampshot' ? 1 : 0; };
const lasShut = () => LH.stow < 9 && LH.stow > LHOLD.stow * .42;
// ---- her trunk, head and legs. The left arm's only a start for aimArm; the right one's hers unless it's holding something (rw)
function lasPose(p, k) { const A = LH, L = LAMP, e = ZG.on ? 0 : L.el, z = ZG.on, u = A.up, hip = (1 - u) * (1 - A.acr) * (1 - A.bk), s = A.set, j = A.jam, t = G.t, b = Math.sin(t * 2.1) * .014 * (1 - .85 * s), hum = A.lit * (.006 + .012 * L.heat) * Math.sin(t * 47), g = A.jab, X = (a, b_, c, d) => a * u + b_ * hip + c * A.acr + d * A.bk, away = A.lit * clamp((L.heat - .45) / .5, 0, 1);
  p.hips[1] = X(-.5, -.62, .02, .1) + .3 * j - .1 * A.sw * A.lit; p.hips[2] = -.05 * A.sw * A.lit;
  p.spine = [X(.14, .1, .12, .12) - e * .3 + .09 * s + .15 * A.lit + .16 * j - .34 * A.hop + b * .4, X(-.34, -.3, .34, .5 * A.side) + .28 * j + .13 * A.sw * A.lit + .08 * g * hip, X(-.03, .05, -.04, .06 * A.side)];
  p.head = [X(.16, .1, .1, .08) - e * .5 + .08 * s - .16 * away - .05 * A.lit + .2 * A.hop, X(.74, .82, -.3, .85 * A.side) - .5 * j + .34 * away, X(.16, .02, .06, .1 * A.side) + .1 * s - .12 * away];
  p.lArm = [-1.5 + b + hum - e * .7, 0, .62]; p.lFore[0] = -.1; p.lClav[2] = X(.12, -.04, .16, 0) + .08 * s;
  // hip: thrown out behind her; across: tucked in at her ribs; behind: up in front of her face, somebody's still there
  p.rArm = [X(-1.12, .62 + .16 * g, -.5, -1.1) - e * .6 * u + .2 * A.hop, 0, X(.95, -.62 - .1 * g, -.1, .1) - .5 * A.hop]; p.rFore[0] = X(-.36, -.55, -1.9, -2.0);
  const c = X(.1, .13, .09, .15) + .06 * s * (1 - .5 * A.walk) + .1 * A.lit + .06 * j + .05 * A.hop; p.lKnee[0] = .3 + c * 1.1; p.rKnee[0] = .36 + c * 1.1; p.crouch = c; if (z || !p.lStep) return;
  p.lStep[2] = .1 * A.lit + .06 * s + .12 * j - .04 * A.hop; p.rStep[2] = -.12 * A.lit - .05 * s - .1 * A.hop; p.rStep[0] = -.05 * A.lit; p.rHeel = .5 * j * A.jab;
  if (A.knee > .01) { const q = A.knee; p.fFree[0] = p.fFree[1] = q; p.lLeg = [fmix(p.lLeg[0], -1.32, q), .1 * q, .12]; p.rLeg = [fmix(p.rLeg[0], .22, q), 0, -.12]; p.lKnee[0] = fmix(p.lKnee[0], 1.42, q); p.rKnee[0] = fmix(p.rKnee[0], 1.72, q); p.crouch = fmix(p.crouch, .46, q); p.rHeel = q; p.hips[1] *= 1 - .7 * q; p.spine[1] -= .3 * q; } }
Object.assign(TREACT, { lamp: lasPose, lampshot: lasPose });
// ---- over whatever she's doing next (37, after her manner): the tip after a full shot, the heat, the putting away
function lasManner(tgt, p, dt, s) { const A = LH, L = LAMP; A.fight = !!s.inCombat; if (!L.g || !L.g.visible) return;
  if (A.tip > 0) { const k = 1 - A.tip, q = Math.sin(Math.PI * Math.pow(k, .55)) * (A.big > 5 ? .45 : 1) * (1 - .5 * A.knee), f = Math.max(0, 1 - k * 4); // she leaned into a kick that never came. By the sixth or so she's nearly learned
    tgt.spine[0] += .2 * q; tgt.head[0] += -.16 * q - .06 * f; tgt.head[2] += .12 * f; tgt.head[1] += .22 * f; tgt.hips[0] += .05 * q; if (p.speed < .4 && !A.knee) { tgt.crouch += .03 * q; mannerFeet(tgt, { l: [.12, .24, .12, 0], r: [-.13, -.2, .45, .7 * q] }, .8 * q); } }
  if (A.vent < LHOLD.vent) { const t = A.vent, w = mUp(t, 0, .12, LHOLD.vent - .3, LHOLD.vent), sh = mUp(t, .08, .16, .8, .98), S = Math.sin(t * 27) * sh, fan = mUp(t, .92, 1.1, 1.6, 1.8), F = Math.sin(t * 27) * fan;
    mannerPut(tgt, { L: mR(mV(mHang(1), mV([.37 + .06 * S, -.06 + .045 * Math.cos(t * 27) * sh, .2], [.13, .02, .27], fan), w), [1, -.5, -.3], [.4 - .3 * sh, .1 + .4 * sh, .4 - .3 * sh], [.3 * S, 0, .5 * S]), R: mR(mV(mHang(-1), mV([-.2, .02, .12], [-.03 + .05 * F, .13 + .02 * F, .27], fan), w), [1, -.6, -.2], [.2, .1, .3 - .2 * fan], [.5 * F, 0, .3 * F]), hd: [.12 * w + .16 * fan, .42 * sh * w + .16 * fan, .12 * sh * w], sp: [-.05 * sh * w + .05 * fan, -.12 * sh * w, -.08 * sh * w] }, w); }
  if (A.stow < LHOLD.stow) { const k = A.stow / LHOLD.stow, u = mUp(k, 0, .26, .74, 1), q = mS(k, .36, .52), hit = mUp(k, .48, .53, .54, .66); // the forearm comes up across her, the other palm meets the end of the barrel and pushes it home
    mannerPut(tgt, { L: mR(mV(mHang(1), [.03 + .02 * hit, .03, .24], u), [1, -.35, .1], [.36 + .5 * u, .1, .5], [0, .2 * u, 0]), R: mR(mV(mHang(-1), mV([-.33, .1, .27], [-.1, .055, .26], q), u), [1, -.5, -.3], [.36 - .3 * u, .1, .35 - .3 * u], [-.7 * u, 0, -.4 * u]), hd: [.24 * u, -.08 * u, -.04 * u], sp: [.04 * u, -.06 * hit, 0] }, 1); } }
// ---- after she's posed and stood where she stands (37, 37c): the left arm along the line, and whatever the right one's got hold of
function lasArms(p, dt) { const A = LH, L = LAMP, h = p.h, P = h.parts; if (!L.g || !L.g.visible || !(A.w > .01 || A.low > .01) || p.state === 'down' || p.state === 'ragdoll') return; const z = ZG.on, act = L.on() || p.state === 'lampshot';
  h.root.updateMatrixWorld(true); P.lArm.getWorldPosition(_lg0); if (z) _lgd.copy(L.dir); else _lgd.subVectors(L.pt, _lg0); if (act || !A.dir) { if (_lgd.lengthSq() < .09) _lgd.set(Math.sin(p.yaw), 0, Math.cos(p.yaw)); _lgd.normalize(); (A.dir || (A.dir = new THREE.Vector3())).copy(_lgd); } else _lgd.copy(A.dir);
  if (z) _lgu.set(0, 1, 0).applyQuaternion(ZG.vis); else _lgu.set(0, 1, 0); _lgl.crossVectors(_lgu, _lgd).normalize(); _lgu.crossVectors(_lgd, _lgl);
  const u = A.up, hip = (1 - u) * (1 - A.acr) * (1 - A.bk), Q = [0, 0, 0], add = (v, k) => { for (let i = 0; i < 3; i++) Q[i] += v[i] * k; }; add(LELB.up, u); add(LELB.hip, hip); add(LELB.acr, A.acr); add(LELB.bk, A.bk); if (A.lit) for (let i = 0; i < 3; i++) Q[i] = lerp(Q[i], LELB.lit[i], A.lit * u); if (A.jam) for (let i = 0; i < 3; i++) Q[i] = lerp(Q[i], LELB.jam[i], A.jam); Q[0] += .3 * A.jab * hip * A.w;
  const lo = act ? 0 : A.low; _lg1.copy(_lgd); if (lo) { for (let i = 0; i < 3; i++) Q[i] = lerp(Q[i], LELB.low[i], lo); _lg1.addScaledVector(_lgu, -.85 * lo).addScaledVector(_lgl, .12 * lo).normalize(); }
  const E = _lgz; _lgx.set(0, 0, 0).addScaledVector(_lgd, Q[0]).addScaledVector(_lgu, Q[1]).addScaledVector(_lgl, Q[2]).normalize(); const r = z || p.state === 'lamp' && A.at0 < dt * 1.5 ? 1 : 1 - Math.exp(-34 * dt); if (!A.ew || z) { A.ew = 1; A.e.copy(_lgx); A.f.copy(_lg1); } else { A.e.lerp(_lgx, r).normalize(); A.f.lerp(_lg1, act ? Math.max(r, .6) : r).normalize(); }
  const w = Math.max(A.w, .85 * lo); aimArm(h, 'l', _lg1.copy(A.e), _lgd.copy(A.f), w); if (w > .5) A.held = 1;
  // the right hand: under the wrist, or a fistful of him
  if (A.rw > .01 && act) { L.g.updateWorldMatrix(true, false); _lg0.set(0, -.045, -.105).applyMatrix4(L.g.matrixWorld); const e = L.t; if (A.jam > .02 && e && e.h && e.h.parts && e.h.parts.chest) { e.h.parts.chest.getWorldPosition(_lg2); _lg2.y += .1; _lg2.addScaledVector(_lgl, -.12).addScaledVector(A.f, -.17); _lg0.lerp(_lg2, A.jam); } armTo(h, 'r', _lg0, A.rw); } }
// a tap at somebody behind her: she's drawn the way she was facing till it's gone, and then she comes round (16i bodyTurn asks)
const lasBack = p => LH.bk > .3 && LH.kind === 'bk' && LAMP.k < .5 && (LAMP.on() && p.st < .16 || p.state === 'lampshot');

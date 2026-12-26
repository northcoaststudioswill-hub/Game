'use strict';
// Starhaven (3D): the director. Every line that is spoken gets a shot of whoever is speaking it. The rules are the
// ordinary ones of film: begin wide enough to see who is there; look over the listener's shoulder at the speaker; come in
// close when the line is felt; change the size of the shot, not only its side; stay on one side of the line between two
// people, so each keeps looking the same way across the cut; hold a shot while the same person goes on talking, and creep
// in. Shots that were staged by hand (story.js) are kept wherever they show the speaker well, and are given back when the
// words are over. A shot is only taken if the face can be seen in it: nothing solid in the way, nobody standing in it,
// the face turned toward it, and clear of the box the words are in.
(function (S) {
  const D = S.director = { log: null }, v3 = (x, y, z) => new THREE.Vector3(x, y, z), _q = v3(), _n = v3(), _c = v3(), pc = new THREE.PerspectiveCamera();
  const who = id => id === 'wren' ? S.actors.player : S.actors.npcs.find(n => n.id === id);
  const here = n => n && n.fig && !n.hidden && n.fig.group.visible !== false;
  const headY = n => { const J = n.fig.J; _q.set(0, (J.headR || 0.13) * 0.9, 0).applyMatrix4(J.head.matrixWorld); return S.clamp(_q.y - n.pos.y, 0.6, 2.6); };   // where their eyes really are: kneeling, sitting, standing
// where they will be looking while they speak: at whom they are speaking to, as far as a head turns on its shoulders (see lookAt in rig.js)
  const faceOf = n => { const y = n.fig.group.rotation.y, t = n._to, d = t ? S.angDiff(y, Math.atan2(t.pos.x - n.pos.x, t.pos.z - n.pos.z)) : 0, a = y + (Math.abs(d) > 2.4 ? 0 : S.clamp(d, -1.1, 1.1) * 0.85); return [Math.sin(a), Math.cos(a)]; };
  // people turn to whom they are talking to; at a cut, so it is never seen happening. (Not someone kneeling, or lying hurt, or who is keeping their back turned: away)
  function turn(n, to, by) { if (!n || !to || n.away || n.moving || n.walkTo || (n.speed || 0) > 0.5 || /kneel|down|look|twirl/.test(n.pose || '')) return; const d = S.angDiff(n.yaw, Math.atan2(to.pos.x - n.pos.x, to.pos.z - n.pos.z)); if (Math.abs(d) < by) return; const was = n.fig.group.matrixWorld.clone(); n.yaw += d - Math.sign(d) * 0.28; n.fig.group.rotation.y = n.yaw; S.rig.carried(n.fig, was); }
  const STRONG = { sad: 1, tears: 1, fierce: 1, surprise: 1, hurt: 1, worry: 0.5, joy: 0.5 };
  // can the camera be there, and see that head from there? 0: no; up to 1: perfectly
  function sees(pos, a, h, skip) {
    const hx = a.pos.x, hy = a.pos.y + h, hz = a.pos.z, dx = pos.x - hx, dy = pos.y - hy, dz = pos.z - hz, d = Math.hypot(dx, dy, dz);
    const r = S.world.resolve(pos.x, pos.z, 0.25, true); if (S.world.camWall(pos.x, pos.y, pos.z)) return 0; if (Math.hypot(r[0] - pos.x, r[1] - pos.z) > 0.05) return 0; if (pos.y < S.world.height(pos.x, pos.z) + 0.3) return 0;
    if (S.world.ray(hx, hy, hz, dx / d, dy / d, dz / d, d, true) < d - 0.15) return 0;
    let k = 1; for (const n of [S.actors.player, ...S.actors.npcs]) { if (n === a || !here(n)) continue; const ox = n.pos.x - hx, oz = n.pos.z - hz, t = (ox * dx + oz * dz) / (dx * dx + dz * dz || 1); if (t < 0.02 || t > 1.02) continue; const off = Math.hypot(ox - dx * t, oz - dz * t), top = n.pos.y + headY(n) + 0.2, at = hy + dy * t; if (at > top) continue; const need = n === skip ? 0.4 : 0.42; if (off < need) return 0; if (off < need + 0.12) k *= 0.8; }   // someone standing in the shot
    const f = faceOf(a), c = (f[0] * dx + f[1] * dz) / (Math.hypot(dx, dz) || 1); return c < 0.05 ? 0.15 * k : k * (0.55 + 0.45 * Math.min(1, c / 0.6));
  }
  // where a head falls in the picture of a camera: x, y from -1 to 1, and how tall it is there
  function framed(pos, look, fov, a, h) { const c = S.gfx.camera; pc.fov = fov; pc.aspect = c.aspect; pc.near = 0.05; pc.far = 400; pc.position.copy(pos); pc.lookAt(look); pc.updateMatrixWorld(); pc.updateProjectionMatrix(); _n.set(a.pos.x, a.pos.y + h, a.pos.z); const d = _n.distanceTo(pos); _n.project(pc); return { x: _n.x, y: _n.y, size: (a.fig.J.headR || 0.13) * 2.2 / (2 * d * Math.tan(fov * Math.PI / 360)), front: _n.z < 1 }; }
  // how badly the one listening (b), standing nearer the camera, spoils a shot of the one speaking (a): over their face is
  // the worst; a head cut by the edge of the picture, or a back that fills it, is poor; a whole head and shoulder is a good shot
  function crowds(q, a, h, b) {
    if (!b || !here(b)) return 0; const T = Math.tan(q.fov * Math.PI / 360), asp = S.gfx.camera.aspect, A = framed(q.pos, q.look, q.fov, a, h), da = q.pos.distanceTo(_c.set(a.pos.x, a.pos.y + h, a.pos.z)), hb = headY(b), db = q.pos.distanceTo(_c.set(b.pos.x, b.pos.y + hb, b.pos.z)); if (db > da + 0.1) return 0;
    const B = framed(q.pos, q.look, q.fov, b, hb); if (!B.front) return 0; const m = 1 / (db * T), ar = (a.fig.J.headR || 0.13) * 1.35 / (da * T), hw = (b.fig.J.headR || 0.13) * 1.35 * m, sw = (b.fig.H || 1.66) * 0.15 * m, neck = B.y - hw * 1.1, x0 = B.x - sw / asp, x1 = B.x + sw / asp, seen = Math.min(1, x1) - Math.max(-1, x0); if (seen <= 0.03) return 0;
    if (Math.abs(A.x - B.x) < (ar + hw) / asp * 0.92 && Math.abs(A.y - B.y) < (ar + hw) * 0.92) return 1; if (A.x > x0 - ar / asp * 0.8 && A.x < x1 + ar / asp * 0.8 && A.y - ar < neck) return 1;   // their head, or their shoulder, over the face
    const under = A.x > x0 && A.x < x1 ? 0.2 : 0;   // they stand right in front, even if the face is clear above them
    const cut = Math.max(0, Math.abs(B.x) + hw / asp - 1) / (2 * hw / asp), tall = Math.max(0, B.y + hw - 1) / (2 * hw); let k = under; if (cut < 0.95) k += cut > 0.3 ? 0.45 : cut * 0.6; else k += Math.min(0.35, seen * 1.2); if (cut < 0.95 && tall > 0.12) k += 0.45; if (seen > 0.62) k += 0.35; else if (seen > 0.5) k += 0.12; return Math.min(1, k);
  }
  // look at a point below the eyes, so that the face sits in the upper part of the picture and the words have the bottom
  const lookFor = (pos, a, h, fov, up, side) => { const d = Math.hypot(pos.x - a.pos.x, pos.y - a.pos.y - h, pos.z - a.pos.z), t = d * Math.tan(fov * Math.PI / 360), l = v3(a.pos.x, a.pos.y + h - t * up, a.pos.z); if (side) { const ux = (a.pos.x - pos.x) / d, uz = (a.pos.z - pos.z) / d; l.x += -uz * t * side; l.z += ux * t * side; } return l; };
  // the ways to shoot a speaker (a) and whoever they are speaking to (b), on side s of the line between them
  function shots(a, b, s, tall) {
    const ha = headY(a), out = {}, asp = S.gfx.camera.aspect, tightX = asp < 1 ? 1.35 : 1, f = faceOf(a);
    const single = (dist, ang, fov, drop, up) => { const base = b ? Math.atan2(b.pos.x - a.pos.x, b.pos.z - a.pos.z) : Math.atan2(f[0], f[1]), y = base + ang * s, pos = v3(a.pos.x + Math.sin(y) * dist * tightX, a.pos.y + ha - (drop || 0) - (tall ? 0.28 : 0), a.pos.z + Math.cos(y) * dist * tightX); return { pos, look: lookFor(pos, a, ha, fov, up, 0), fov }; };
    if (b) { const dx = a.pos.x - b.pos.x, dz = a.pos.z - b.pos.z, d = Math.hypot(dx, dz) || 1, ux = dx / d, uz = dz / d, rx = uz * s, rz = -ux * s, hb = headY(b), mid = v3((a.pos.x + b.pos.x) / 2, 0, (a.pos.z + b.pos.z) / 2);
      if (d < 4.5) {   // over the shoulder: back far enough to have the whole of their head in the picture, on the other side of it from the face; then closer in, and past them
        const over = (bk, side, fov, off, y) => { const pos = v3(b.pos.x - ux * bk + rx * side, y, b.pos.z - uz * bk + rz * side), vx = a.pos.x - pos.x, vz = a.pos.z - pos.z, hand = (b.pos.x - pos.x) * -vz + (b.pos.z - pos.z) * vx > 0 ? 1 : -1; return { pos, look: lookFor(pos, a, ha, fov, 0.3, off * Math.min(asp, 1.8) * hand), fov, b }; }, top = b.pos.y + hb, eye = a.pos.y + ha;
        out.over = hb - ha < 0.24 ? [over(1.3, d < 1.7 ? 1.28 : 1.05, 33, 0.24, Math.max(top, eye) + 0.1), over(1.05, 1.35, 36, 0.16, Math.max(top, eye) + 0.08), over(0.85, d < 1.8 ? 0.98 : 0.8, d < 1.6 ? 38 : 32, 0, Math.max(top, eye) + 0.1)]
          : [over(1.75, 1.5, 36, 0.3, top + 0.12), over(1.5, 1.75, 38, 0.26, S.lerp(eye, top, 0.6))]; }   // a grown woman listening to a child: further back and further round, so that she stands beside the child in the picture and not in front
      if (d < 7) { const up = asp < 1, fov = up ? 46 : 38, turned = up ? 0.75 : 0.3, w = (d / 2 * (up ? 0.8 : 1) + (up ? 0.42 : 0.75)) / (Math.tan(fov * Math.PI / 360) * Math.min(asp, 1.9)), dist = Math.max(2.5, w) / (up ? 1.25 : 1), y0 = Math.max(a.pos.y + ha, b.pos.y + hb), pos = v3(mid.x + rx * dist - ux * turned * dist, y0 + 0.15, mid.z + rz * dist - uz * turned * dist), t = Math.hypot(pos.x - mid.x, pos.z - mid.z) * Math.tan(fov * Math.PI / 360); out.two = { pos, look: v3(mid.x, y0 - t * 0.34, mid.z), fov, both: b }; } }
    out.mid = [single(1.95, 0.52, 30, 0.02, 0.34), single(1.7, 0.78, 32, 0.02, 0.34), single(1.55, 1.05, 34, 0.02, 0.34)]; out.close = [single(1.32, 0.42, 27, 0.03, 0.26), single(1.25, 0.75, 29, 0.03, 0.26)]; out.wide = single(3.1, 0.7, 36, -0.05, 0.36); out.side = single(1.9, 0.95, 31, 0, 0.34);
    { const y = Math.atan2(f[0], f[1]) + 0.45 * s, pos = v3(a.pos.x + Math.sin(y) * 1.9, a.pos.y + ha, a.pos.z + Math.cos(y) * 1.9); out.front = { pos, look: lookFor(pos, a, ha, 30, 0.34, 0), fov: 30 }; }   // from wherever they are looking, if that is away from everyone
    return out;
  }
  const TRY = { two: ['two', 'over', 'mid', 'wide'], over: ['over', 'mid', 'side', 'close', 'wide', 'front'], mid: ['mid', 'side', 'over', 'close', 'wide', 'front'], close: ['close', 'mid', 'side', 'over', 'wide', 'front'], wide: ['wide', 'mid', 'side', 'close', 'front'] };
  // one conversation (or one run of lines in a scene): what has been shown so far
  let C = null;
  D.begin = function (kind, partner) { C = { kind, partner: partner || null, side: 0, last: null, type: null, held: 0, overs: 0, n: 0, staged: S.cam.mode === 'cine' ? S.cam.shot : null, stagedN: 0, mine: null }; };
  D.on = () => !!C; D.mine = () => C && C.mine;
  function listener(a) {   // whom are they talking to: the last one to speak; else the one she walked up to, or she herself; else whoever is nearest in front of them
    const P = S.actors.player, near = n => here(n) && n !== a && Math.hypot(n.pos.x - a.pos.x, n.pos.z - a.pos.z) < 7 && Math.abs(n.pos.y - a.pos.y) < 2;
    if (C.last === a && a._to && near(a._to)) return a._to;   // going on: to the same person
    if (a.saysTo) { const t = [P, ...S.actors.npcs].find(n => n.pos === a.saysTo); if (near(t)) return t; } if (C.last && C.last !== a && near(C.last)) return C.last; if (C.prev && C.prev !== a && near(C.prev)) return C.prev; if (C.partner && near(C.partner)) return C.partner; if (near(P)) return P;
    let best = null, bd = 6; for (const n of S.actors.npcs) if (near(n)) { const d = Math.hypot(n.pos.x - a.pos.x, n.pos.z - a.pos.z); if (d < bd) { bd = d; best = n; } } return best; }
  // called across a distance: too far off to share a picture with, but it is still them they are looking at
  function farther(a) { const P = S.actors.player, t = a.saysTo ? [P, ...S.actors.npcs].find(n => n.pos === a.saysTo) : C.prev && C.prev !== a ? C.prev : P; return t && t !== a && here(t) && t.pos.distanceTo(a.pos) < 40 ? t : null; }
  function cut(sh, type, a) {   // the shot goes on creeping in, and goes with them if they move
    const p0 = sh.pos.clone(), l0 = sh.look.clone(), o = a.pos.clone(), m = v3(0, 0, 0), dir = l0.clone().sub(p0), creep = type === 'two' || type === 'wide' ? 0.05 : 0.085;
    S.cam.cine(p0, l0, sh.fov, (t, s) => { m.x = S.damp(m.x, a.pos.x - o.x, 6, S.dtCam || 1 / 60); m.y = S.damp(m.y, a.pos.y - o.y, 6, S.dtCam || 1 / 60); m.z = S.damp(m.z, a.pos.z - o.z, 6, S.dtCam || 1 / 60); const k = (1 - Math.exp(-t * 0.16)) * creep; s.pos.copy(p0).addScaledVector(dir, k).add(m); s.look.copy(l0).add(m); });
    document.body.classList.add('directed'); C.mine = S.cam.shot; C.type = type; C.held = 0; C.shot = sh; if (S.gfx.post) S.gfx.post.focus = p0.distanceTo(l0); }
  // a line is about to be spoken
  D.line = function (id, text, ex) {
    if (!C || S.cam.mode === 'flight') return; C.n++; const cam = S.cam, voice = id === 'mind', a = id === 'narr' ? null : voice ? S.actors.player : who(id);   // (a voice in her head: it is her face we watch)
    if (cam.mode !== 'cine') C.staged = null; else if (cam.shot !== C.mine && cam.shot !== C.staged) { C.staged = cam.shot; C.stagedN = 0; }   // the scene has set a new shot of its own
    if (!a || !here(a)) {   // the storyteller: a scene's own picture; or both of them, seen from a little way off
      if (C.staged) { if (cam.shot !== C.staged) back(); return; } const x = C.partner && here(C.partner) ? C.partner : null; if (x && C.type !== 'two') take('two', x, S.actors.player, false); return; }
    a.fig.group.updateMatrixWorld(true); const h = headY(a), feel = voice ? 0 : STRONG[ex] || 0, b = a.speaksTo && here(a.speaksTo) ? a.speaksTo : listener(a), same = C.last === a, at = b || farther(a); a._to = at; if (!same) { C.prev = C.last; C.last = a; }
    if (C.staged && cam.shot === C.staged) { const f = framed(cam.shot.pos, cam.shot.look, cam.shot.fov || 42, a, h), good = f.front && Math.abs(f.x) < 0.8 && f.y > -0.25 && f.y < 0.9 && f.size > 0.085 && sees(cam.shot.pos, a, h) > 0.5; C.stagedN++; if (good && C.stagedN <= 3) return; if (C.n === 1 && C.kind === 'scene' && cam.shot.t < 0.3 && f.front && Math.abs(f.x) < 0.95 && f.y > -0.4 && f.y < 0.95 && f.size > 0.05) return; }   // it already shows them well (or it is the scene's opening picture, which gets its line)
    if (same && C.mine && cam.shot === C.mine && !(feel >= 1 && C.type !== 'close')) { C.held++; if (C.held < 2 && C.type !== 'two') return; }   // still talking: hold it, for a line or two
    turn(a, at, 0.7); if (b) { turn(b, a, 1.1); b._to = a; }
    const size = feel >= 1 ? 'close' : C.n === 1 && b ? 'over' : same ? (C.type === 'mid' ? 'close' : C.type === 'close' ? 'over' : 'mid') : C.type === 'over' ? (C.overs++ % 2 ? 'mid' : 'over') : C.type === 'close' || C.type === 'mid' ? (feel ? 'mid' : 'over') : 'over';
    take(size, a, b, /^(vael|rowan|king|tidelord|garrick)$/.test(id));
  };
  function take(size, a, b, tall) {
    a.fig.group.updateMatrixWorld(true); if (b) b.fig.group.updateMatrixWorld(true); const h = headY(a);
    // which side of them to stand on: chosen once, by where both of them can best be seen from, and kept to. (Seen from the other one, the same side is the other hand.)
    const flip = b && C.a0 && b === C.a0 && a !== C.a0 ? -1 : 1; if (!C.side) { C.a0 = a; const score = s => { let k = 0; const m = shots(a, b, s, tall); for (const t of ['over', 'mid', 'close']) if (m[t]) k += sees(m[t][0].pos, a, h, m[t][0].b); if (b) { const m2 = shots(b, a, -s); for (const t of ['over', 'mid', 'close']) if (m2[t]) k += sees(m2[t][0].pos, b, headY(b), m2[t][0].b); } return k; }, l = score(1), r = score(-1); C.side = r > l + 0.05 ? -1 : 1; }
    let s = C.side * flip; if (b && C.a0 !== a && C.a0 !== b) { const c = S.gfx.camera.position, cr = (b.pos.z - a.pos.z) * (c.x - a.pos.x) - (b.pos.x - a.pos.x) * (c.z - a.pos.z); s = cr >= 0 ? 1 : -1; }   // someone new: from whichever side of them we already are
    // the first way of shooting it that can be stood in and that the listener does not spoil; failing that, the one they spoil least
    let best = null, bk = 1.35; for (const side of [s, -s]) { const m = shots(a, b, side, tall); TRY[size].forEach((t, i) => { [].concat(m[t] || []).forEach((q, j) => {
      const cost = (side === s ? 0 : 0.3) + i * 0.1 + j * 0.06; if (cost >= bk) return; if (D.log) D.log.push([a.id, b && b.id, t, j, 'sees', +sees(q.pos, a, h, q.b).toFixed(2), b && +a.pos.distanceTo(b.pos).toFixed(2)]); if (sees(q.pos, a, h, q.b) < 0.5 || (q.both && sees(q.pos, q.both, headY(q.both), a) < 0.12)) return; const f = framed(q.pos, q.look, q.fov, a, h); if (Math.abs(f.x) > 0.85 || f.y < -0.1 || f.y > (document.body.classList.contains('cine') ? 0.76 : 0.92)) return;
      const k = cost + (q.both ? 0 : crowds(q, a, h, b)); if (D.log) D.log.push([t, j, side === s, +cost.toFixed(2), +k.toFixed(2)]); if (k < bk) { bk = k; best = { q, t, side }; } }); }); }
    if (best) { if (best.side !== s && C.kind === 'talk') C.side = -C.side; cut(best.q, best.t, a); return true; }
    return false;   // nowhere to stand: whatever was on the screen stays
  }
  function back() { S.cam.shot = C.staged; S.cam.mode = 'cine'; S.gfx.camera.fov = C.staged.fov || 42; S.gfx.camera.updateProjectionMatrix(); C.type = null; }
  // the words are over: a scene has its own shot again; a talk she began ends when the story lets go of it (see run in story.js)
  D.rest = function () { if (!C) return; if (C.kind === 'scene') document.body.classList.remove('directed'); if (S.cam.mode !== 'cine' || S.cam.shot !== C.mine) return; if (C.staged) back(); else if (C.kind === 'scene') { S.cam.endCine(0.7); C.type = null; } };
  D.end = function (blend) { document.body.classList.remove('directed'); if (!C) return; for (const n of [S.actors.player, ...S.actors.npcs]) n._to = null; const m = C.mine, st = C.staged; C = null; if (S.cam.mode === 'cine' && S.cam.shot === m && !st) S.cam.endCine(blend == null ? 0.7 : blend); };
  // for the tests: how well the one who is speaking can be seen, right now
  D.judge = function (id) { const a = who(id === 'mind' ? 'wren' : id); if (!here(a)) return null; const c = S.gfx.camera, h = headY(a), l = v3(0, 0, -1).applyQuaternion(c.quaternion).multiplyScalar(5).add(c.position), f = framed(c.position, l, c.fov, a, h); const R = a.fig.J.headRig, shown = o => { let v = !!o.layers.mask; for (let q = o; q; q = q.parent) v = v && q.visible; return v; }, face = shown(R.head) && (R.isFar() || R.eyes.every(e => shown(e.ball.children[1]))); return { face, away: !!a.away, x: +f.x.toFixed(2), y: +f.y.toFixed(2), size: +f.size.toFixed(3), sees: +sees(c.position, a, h, C && C.shot && C.shot.b).toFixed(2), crowd: C && C.type && C.type !== 'two' && a._to ? +crowds({ pos: c.position, look: l, fov: c.fov }, a, h, a._to).toFixed(2) : 0, type: C ? C.type : null, side: C ? C.side : 0, staged: !!(C && C.staged && S.cam.shot === C.staged), mode: S.cam.mode }; };
})(window.SH);

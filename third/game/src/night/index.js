// THE NIGHT. By day the line cuts, by night it leads. (Vera)
//   begin -> lead: she skates beside you, hand in hand. The line closes nothing any more, it stays, and what lies on the plain gets up when you pass it and follows your line.
//   seat:  led into the old ring in the middle, a walker takes its place and kneels, and its seam goes on burning. Three seats, three walkers.
//   dawn:  all three sit. The sun comes up behind them. Then the plain from above, with everything you ever drew, and the game is over, or not: free skating with her.
// Events: night {step:'begin'|'lead'|'call'|'up'|'seat'|'dawn'|'above'|'free', name?, pos?, n?}
import * as THREE from 'three';
const V = () => new THREE.Vector3(), clamp = THREE.MathUtils.clamp, wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), ease = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
export const RING = { x: 0, z: -52, r: 46, seats: { table: 2.6, heron: -.5, rib: .95 }, far: { table: 74, heron: 48, rib: 48 } };
const GAIT = { table: { v: 10.5, turn: .42, gap: 34, call: 46, near: 18, off: 32, lead: 48, d: 74, h: 16 }, heron: { v: 14, turn: .52, gap: 30, call: 44, near: 34, off: 17, lead: 42, d: 62, h: 12 }, rib: { v: 13, turn: .75, gap: 20, call: 36, near: 17, off: 18, lead: 30, d: 44, h: 7 } };
export default function create(G) {
  const N = { on: false, step_: '', t: 0, seated: [], following: [], boost: 1, RING, begin, stay, step, frame, levelStart, sister, walk, hands, seat: n => seatOf(n), force() { for (const [n, s] of st) if (s.mode !== 'sit') { s.mode = 'sit'; s.w.W.kneel(); N.seated.push(n); } say('dawn'); }, get state() { return N.step_; } };
  // when the hands meet the plain comes to rest: pits and pillars round the two of them close, so that they stand on level ground
  G.events.on('last', e => { if (e.step !== 'hand') return; const P = G.player.pos; for (const q of [...(G.ground.shapes || [])]) if ((q.kind === 'pit' || q.kind === 'pillar') && !q.healing && (q.poly.some(c => (c.x - P.x) ** 2 + (c.z - P.z) ** 2 < 500) || G.ground.inside(q.poly, P.x, P.z))) G.ground.heal(q, 1.8); });
  const st = new Map(), at = V(), side = V(), hold = { a: { side: 'L', pos: V(), k: 0, point: V() }, b: { side: 'R', pos: V(), k: 0, point: V() } }; let joined = 0, sideYaw = 0, called = 0, camT = 0, saved = null;
  const say = (s, d = {}) => { N.step_ = s; N.t = 0; G.events.emit('night', { step: s, ...d }); }, tell = (s, d) => G.events.emit('night', { step: s, ...d });
  // ---- the old ring and its three seats, drawn thin and red on the crust
  const group = new THREE.Group(); group.visible = false; group.name = 'night'; G.scene.add(group);
  const red = new THREE.MeshBasicMaterial({ color: '#c41a14', side: THREE.DoubleSide, fog: false }), hot = new THREE.MeshBasicMaterial({ color: '#ff3a20', side: THREE.DoubleSide, fog: false, transparent: true, opacity: .9 });
  function band(x, z, r, w, mat, from = 0, to = Math.PI * 2) { const n = Math.max(24, Math.ceil(r * (to - from) / 1.2)), p = [], ix = []; for (let i = 0; i <= n; i++) { const a = from + (to - from) * i / n; for (const q of [r - w / 2, r + w / 2]) { const X = x + Math.sin(a) * q, Z = z + Math.cos(a) * q; p.push(X, G.ground.height(X, Z) + .06, Z); } if (i) { const o = i * 2; ix.push(o - 2, o - 1, o, o - 1, o + 1, o); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); const m = new THREE.Mesh(g, mat); group.add(m); return m; }
  const seatOf = n => { const a = RING.seats[n]; return { x: RING.x + Math.sin(a) * RING.far[n], z: RING.z + Math.cos(a) * RING.far[n], yaw: a + Math.PI }; }, lamps = {};
  function drawRing() { group.clear(); band(RING.x, RING.z, RING.r + 22, .9, red); band(RING.x, RING.z, 7, .5, red); for (const n in RING.seats) { const s = seatOf(n); lamps[n] = band(s.x, s.z, 11, .7, hot.clone()); } group.visible = true; }

  function begin() {
    if (N.on) return; N.on = true; N.seated.length = N.following.length = 0; st.clear(); called = 0; const P = G.player, H = G.hunter;
    G.chars.last.end?.(); H.scene.stop(); P.setCine(false); P.warm?.(); G.line.clear(); G.line.hold = true; G.art.night(1, 3); if (!H.awake) H.awake = true; H.mode = 'beside'; H.near = 0; H.gap = 99;
    if (Math.hypot(P.pos.x - H.pos.x, P.pos.z - H.pos.z) > 6) H.pos.copy(P.pos); for (const f of [...G.entities]) if (f.small) G.removeEntity(f); G.foes.list?.clear?.();
    for (const w of G.foes.walkers) { if (!w.down) w.fell(); st.set(w.name, { w, mode: 'lie', on: 0, t: 0 }); } drawRing(); N.boost = 1.15; G.save.data.best.night = true; G.save.write(); say('begin'); G.game.setState('playing');
  }
  function levelStart() { if (N.on) { G.cam.override = null; } N.on = false; N.step_ = ''; N.boost = 1; group.visible = paper.visible = false; pen = null; st.clear(); joined = 0; if (G.params.has('night') && G.game.levelId === 'plain') setTimeout(() => begin(), 0); }

  // ---- lift the heel at night and the two of you turn round each other, both hands held, still gliding. Let go, and you fly on faster
  const spin = N.spin = { on: false, k: 0, a: 0, w: 0, t: 0 };
  function turnRound(dt) {
    const P = G.player, down = G.input.lift?.down && P.grounded && P.speed > 3 && P.state !== 'cine'; if (down && !spin.on) { spin.on = true; spin.t = 0; if (spin.k < .1) { spin.a = P.yaw + Math.PI / 2; spin.w = 2; } tell('spin', { pos: P.pos.clone() }); }
    if (!down && spin.on) { spin.on = false; if (spin.t > .5) { P.pay?.(-Math.min(.55, spin.t * .22)); tell('fling', { pos: P.pos.clone(), k: Math.min(1, spin.t / 2.5) }); } }
    if (spin.on) spin.t += dt; spin.w += ((spin.on ? 9.5 : 0) - spin.w) * Math.min(1, dt * (spin.on ? 2.2 : 5)); spin.k += ((spin.on ? 1 : 0) - spin.k) * Math.min(1, dt * 6); spin.a += spin.w * dt;
  }
  // ---- she is beside you, on the side that is outside of the curve, and never in the way
  function sister(dt) {
    const H = G.hunter, P = G.player; H.mode = 'beside'; turnRound(dt); const want = P.yaw + Math.PI / 2; sideYaw = want + wrap(spin.a - want) * (spin.k > .02 ? 1 : 0); side.set(Math.sin(sideYaw), 0, Math.cos(sideYaw)); at.copy(P.pos).addScaledVector(side, .92); const d = Math.hypot(at.x - H.pos.x, at.z - H.pos.z), k = 1 - Math.exp(-(d > 5 ? 3.2 : spin.on ? 40 : 16) * dt); H.pos.x += (at.x - H.pos.x) * k; H.pos.z += (at.z - H.pos.z) * k;
    const g = G.ground.height(H.pos.x, H.pos.z), y = d < 3 ? Math.max(g, P.pos.y) : g; H.pos.y += (y - H.pos.y) * (1 - Math.exp(-14 * dt)); { const face = spin.on ? sideYaw + Math.PI : P.yaw; H.yaw = (H.yaw ?? P.yaw) + wrap(face - (H.yaw ?? P.yaw)) * (1 - Math.exp(-(spin.on ? 22 : 9) * dt)); } H.speed = P.speed;
    joined += ((d < .7 ? 1 : 0) - joined) * Math.min(1, dt * 3);
  }
  // two hands and one grip between them
  function hands(which) { if (!N.on || joined < .05) return null; const P = G.player.pos, H = G.hunter.pos, h = hold[which], y = .84 + Math.sin(G.time.t * 5) * .02; at.set((P.x + H.x) / 2, (P.y + H.y) / 2 + y, (P.z + H.z) / 2); side.subVectors(H, P).setY(0).normalize(); h.pos.copy(at).addScaledVector(side, which === 'a' ? -.07 : .07); h.point.set(side.x * (which === 'a' ? .35 : -.35), -1, side.z * (which === 'a' ? .35 : -.35)).normalize(); h.k = joined; return h; }

  // ---- a walker that got up. It walks your line, always a good way behind you, and never looks for anything else
  function walk(w, dt) {
    const s = st.get(w.name), W = w.W, g = GAIT[w.name]; if (!s) return; s.t += dt; const P = G.player.pos, L = G.line.points;
    if (s.mode === 'lie') { W.drive(dt, { speed: 0, turn: 0 }); const d = Math.hypot(P.x - W.pos.x, P.z - W.pos.z); if (d < g.call && N.t > 1.5 && G.player.speed > 2 || s.call) { s.mode = 'rise'; s.t = 0; W.wake?.(); tell('call', { name: w.name, pos: W.pos.clone(), n: N.following.length }); G.cam.shake?.(.25, 3); const m = W.pos.clone(); m.y = G.ground.height(m.x, m.z) + (w.name === 'rib' ? 3 : 11); G.cam.focus?.({ pos: m, dist: g.d, height: g.h, time: 5.2, yaw: Math.atan2(W.pos.x - P.x, W.pos.z - P.z) }); } return; }
    if (s.mode === 'rise') { W.drive(dt, { speed: 0, turn: 0 }); if (W.state === 'walk') { s.mode = 'follow'; s.t = 0; N.following.push(w.name); s.on = -1; tell('up', { name: w.name, pos: W.pos.clone(), n: N.following.length }); } return; }
    let tx, tz, v = g.v; const seat = seatOf(w.name), ds = Math.hypot(seat.x - W.pos.x, seat.z - W.pos.z), inRing = Math.hypot(P.x - RING.x, P.z - RING.z) < RING.r + 22;
    if (s.mode === 'follow') {
      // hold on to a point of the line by its number: the line only grows
      const head = L.length ? L[L.length - 1] : null; if (!head) { W.drive(dt, { speed: 0, turn: 0 }); return; }
      if (s.on < 0) { let b = 0, bd = 1e9; for (let i = 0; i < L.length; i++) { const q = Math.hypot(L[i].x - W.pos.x, L[i].z - W.pos.z); if (q <= bd) { bd = q; b = i; } } s.on = b; }
      s.on = Math.min(s.on, L.length - 1); const away = i => Math.hypot(L[i].x - W.pos.x, L[i].z - W.pos.z); while (s.on < L.length - 1 && (away(s.on) < g.near || (s.on < L.length - 24 && away(s.on + 24) < away(s.on)))) s.on++;
      const rest = head.d - L[s.on].d + Math.hypot(L[s.on].x - W.pos.x, L[s.on].z - W.pos.z); tx = L[s.on].x; tz = L[s.on].z; v *= clamp((rest - g.gap) / 18, 0, 1.25);
      // near you it walks beside you, a little ahead, where you can see its feet come down
      if (Math.hypot(P.x - W.pos.x, P.z - W.pos.z) < 75 && G.player.speed > 3) { const y = G.player.yaw, fx = Math.sin(y), fz = Math.cos(y), k = (W.pos.x - P.x) * fz - (W.pos.z - P.z) * fx; s.side ??= Math.sign(k) || 1; if (k * s.side < -12) s.side = -s.side; const slim = clamp(G.camera.aspect / 1.5, .5, 1), off = g.off * slim, X = P.x + fx * g.lead + fz * s.side * off, Z = P.z + fz * g.lead - fx * s.side * off, q = Math.hypot(X - W.pos.x, Z - W.pos.z); tx = X + fx * 24; tz = Z + fz * 24; const ahead = (W.pos.x - X) * fx + (W.pos.z - Z) * fz; v = clamp(G.player.speed - ahead * .22, 0, g.v * 1.3); void q; }
      if (inRing && (Math.hypot(W.pos.x - RING.x, W.pos.z - RING.z) < RING.r + 40)) { s.mode = 'seat'; s.t = 0; }
    } else if (s.mode === 'seat') { tx = seat.x; tz = seat.z; v *= clamp(ds / 22, .25, 1); if (ds < 7 || s.t > 45) { s.mode = 'turn'; s.t = 0; } }
    else if (s.mode === 'turn') { const e = wrap(seat.yaw - W.yaw); W.drive(dt, { speed: .6, turn: clamp(e, -.45, .45) }); if (Math.abs(e) < .16 || s.t > 9) { s.mode = 'sit'; s.t = 0; W.kneel(); N.seated.push(w.name); N.following.splice(N.following.indexOf(w.name), 1); tell('seat', { name: w.name, pos: W.pos.clone(), n: N.seated.length }); if (N.seated.length === 3) say('dawn'); else N.step_ = 'lead'; } return; }
    else { W.drive(dt, { speed: 0, turn: 0 }); return; }
    const e = wrap(Math.atan2(tx - W.pos.x, tz - W.pos.z) - W.yaw); W.drive(dt, { speed: v * (Math.abs(e) > 1.2 ? .45 : 1), turn: clamp(e * 1.1, -g.turn, g.turn) });
  }

  // ---- everything you ever draw, day and night, one point every two and a half metres; 9999 = the heel was up. It is part of the save
  let pen = null; function note() { const T = G.game.stats.trace ??= [], P = G.player.pos; if (T.length > 16000 || G.game.state !== 'playing' || G.game.levelId !== 'plain') return; if (!G.line.cutting || G.player.state === 'cine') { if (pen) { pen = null; T.push(9999, 9999); } return; } if (pen && Math.hypot(P.x - pen[0], P.z - pen[1]) < 2.5) return; if (pen && Math.hypot(P.x - pen[0], P.z - pen[1]) > 12) T.push(9999, 9999); pen = [P.x, P.z]; T.push(Math.round(P.x * 10) / 10, Math.round(P.z * 10) / 10); }
  const paper = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ color: '#c41a14', side: THREE.DoubleSide, fog: false, depthTest: false })); paper.frustumCulled = false; paper.visible = false; paper.renderOrder = 60; G.scene.add(paper);
  function drawAll() { const T = G.game.stats.trace || [], p = [], ix = []; let n = 0, on = false; for (let i = 0; i < T.length; i += 2) { const x = T[i], z = T[i + 1]; if (x > 9000) { on = false; continue; } const a = on ? i - 2 : i, b = i + 3 < T.length && T[i + 2] < 9000 ? i + 2 : i; let dx = T[b] - T[a], dz = T[b + 1] - T[a + 1]; const l = Math.hypot(dx, dz) || 1, w = .75; dx /= l; dz /= l; p.push(x - dz * w, 1, z + dx * w, x + dz * w, 1, z - dx * w); if (on) ix.push(n - 2, n - 1, n, n - 1, n + 1, n); n += 2; on = true; } paper.geometry.dispose(); const g = paper.geometry = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.setDrawRange(0, 0); paper.userData.n = ix.length; paper.visible = true; }
  // ---- after the end: the plain by day, the three in their seats, and the two of you, for as long as you like. The line cuts again
  function stay() { N.on = true; N.step_ = 'free'; N.t = 0; N.boost = 1.2; paper.visible = false; G.cam.override = null; G.player.setCine(false); G.line.hold = false; G.hunter.mode = 'beside'; G.cam.snap(); G.game.setState('playing'); tell('free'); }
  function step(dt) { note(); if (N.step_ === 'free') return; if (!N.on) return; N.t += dt; G.line.hold = true; { // somebody on legs as high as a church follows you: you wait for it with every stroke
      let want = 1.3; const P = G.player.pos, fx = Math.sin(G.player.yaw), fz = Math.cos(G.player.yaw); for (const [n, s] of st) { if (s.mode === 'rise') want = Math.min(want, .45); else if (s.mode === 'follow') { const W = s.w.W, back = (P.x - W.pos.x) * fx + (P.z - W.pos.z) * fz; want = Math.min(want, clamp(.86 - back / 130, .66, 1)); } } N.boost += (want - N.boost) * Math.min(1, dt * 1.6); } if (N.step_ === 'begin' && N.t > 2) say('lead');
    if (N.step_ === 'dawn') { if (N.t > 5 && !saved) { saved = true; G.art.dawn?.(); } if (N.t > 24) { saved = null; above(); } }
    if (N.step_ === 'above' && N.t > 20) { N.on = false; N.step_ = 'free'; G.game.finish(); } }
  // ---- the last picture: the plain as a sheet of paper with everything you ever drew
  const from = V(), look = V(), dir = V(); function above() { say('above'); drawAll(); from.copy(G.camera.position); G.camera.getWorldDirection(dir); look.copy(from).addScaledVector(dir, 20); G.cam.override = { pos: from.clone(), look: look.clone(), fov: G.camera.fov }; G.player.setCine(true); }
  let wide = 0, flare = 0; G.events.on('walker:step', e => { const s = N.on && st.get(e.name); if (s && e.pos) { s.foot = 1; s.fx = e.pos.x; s.fy = e.pos.y; s.fz = e.pos.z; } }); G.events.on('line:note', () => { flare = 1; }); const embers = G.art.U.uEmber.value; function glow() { // at her heel, and at the open seams: the nearest first, a phone draws only two
    const P = G.player.pos; G.art.U.uEmberN.value = G.quality === 'low' ? 2 : 4; flare *= .94; embers[0].set(P.x, P.y + .25, P.z, 2.6 + flare * 2.6); const l = []; for (const w of G.foes.walkers) { const s = st.get(w.name), q = w.W.seam?.[4]; if (!s || !q) continue; s.glow = (s.glow || 0) + ((s.mode === 'lie' ? 0 : s.mode === 'sit' ? 11 : 7) - (s.glow || 0)) * .03; l.push([Math.hypot(q.x - P.x, q.z - P.z), q, s.glow]); if (s.foot > .03) { s.foot *= .93; l.push([Math.hypot(s.fx - P.x, s.fz - P.z) * .6, { x: s.fx, y: s.fy + .4, z: s.fz }, 3 + s.foot * 9]); } } l.sort((a, b) => a[0] - b[0]); for (let i = 0; i < 3; i++) if (l[i]) embers[i + 1].set(l[i][1].x, l[i][1].y + 1.5, l[i][1].z, l[i][2]); }
  function frame() {
    if (!N.on) { if (embers[0].w) for (const e of embers) e.w = 0; return; } glow(); for (const n in lamps) { const s = st.get(n)?.mode; lamps[n].material.opacity = s === 'sit' ? 1 : .35 + .25 * Math.sin(G.time.t * 2 + RING.seats[n]); }
    { const o = N.following.length && !G.cam.cinematic && !G.cam.override ? 1 : 0, c = G.camera; wide += (o - wide) * .03; if (wide > .01 && !G.cam.cinematic && !G.cam.override) { c.getWorldDirection(dir); c.position.addScaledVector(dir, -5.5 * wide); const g = G.ground.height(c.position.x, c.position.z) + .7; c.position.y = Math.max(g, c.position.y - .9 * wide); c.rotateX(.15 * wide); c.updateMatrixWorld(); } }      // with a giant beside you the lens steps back and looks up
    if (N.step_ === 'above') { const k = ease(N.t / 14), o = G.cam.override; o.pos.set(from.x + (RING.x - from.x) * k, from.y + (470 - from.y) * k ** 1.6, from.z + (RING.z + 60 - from.z) * k); o.look.copy(look).lerp(dir.set(RING.x, 0, RING.z), ease(N.t / 6)); const q = clamp((N.t - 4) / 13, 0, 1); paper.geometry.setDrawRange(0, Math.floor(paper.userData.n * q * q * (1.6 - .6 * q) / 6) * 6); }
  }
  return N;
}
